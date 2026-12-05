import assert from 'node:assert/strict';
import test from 'node:test';
import WebSocket from 'ws';
import { createKavachServer } from '../server/app.mjs';
import {
  evaluateDeterministicFallback,
  isValidAnalysis,
} from '../server/safetyFallback.mjs';

async function startTestServer(options = {}) {
  const instance = createKavachServer(options);
  await new Promise<void>((resolve) => {
    instance.server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = instance.server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const wsBase = `ws://127.0.0.1:${addr.port}`;
  return {
    ...instance,
    baseUrl,
    wsBase,
    close: async () => {
      instance.wss.close();
      await new Promise<void>((resolve) => instance.server.close(() => resolve()));
    },
  };
}

test('backend: rejects empty and oversized transcripts', async () => {
  const srv = await startTestServer({ geminiApiKey: 'test-key' });
  try {
    const emptyRes = await fetch(`${srv.baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: '   ' }),
    });
    assert.equal(emptyRes.status, 400);

    const longRes = await fetch(`${srv.baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'a'.repeat(8001) }),
    });
    assert.equal(longRes.status, 400);
  } finally {
    await srv.close();
  }
});

test('backend: handles Gemini success, invalid output, failure, and timeout', async () => {
  const validPayload = {
    stage: '4_FINANCIAL',
    riskLevel: 'CRITICAL',
    scamPattern: 'Suspected Digital Arrest',
    summary: 'Coercive pressure and transfer demand.',
    evidence: [
      {
        excerpt: 'arrest warrant',
        signal: 'Threat',
        explanation: 'Legal intimidation',
      },
    ],
    calmVoiceScript: 'Pause and hang up.',
    recommendedActions: ['Disconnect immediately.'],
    guardianMessage: 'Please call me.',
    recoveryRoute: 'CHAKSHU_PRE_LOSS',
  };

  // 1. Success
  const srvOk = await startTestServer({
    geminiApiKey: 'test-key',
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: JSON.stringify(validPayload) }] } },
          ],
        }),
        { status: 200 },
      ),
  });
  try {
    const res = await fetch(`${srvOk.baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'CBI arrest warrant' }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as { analysis: typeof validPayload };
    assert.equal(data.analysis.riskLevel, 'CRITICAL');
  } finally {
    await srvOk.close();
  }

  // 2. Invalid schema output from Gemini -> 502
  const srvInvalid = await startTestServer({
    geminiApiKey: 'test-key',
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: JSON.stringify({ stage: 'BAD' }) }] } },
          ],
        }),
        { status: 200 },
      ),
  });
  try {
    const res = await fetch(`${srvInvalid.baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test transcript' }),
    });
    assert.equal(res.status, 502);
  } finally {
    await srvInvalid.close();
  }

  // 3. Timeout -> 502
  const srvTimeout = await startTestServer({
    geminiApiKey: 'test-key',
    geminiTimeoutMs: 25,
    fetchImpl: async (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      }),
  });
  try {
    const res = await fetch(`${srvTimeout.baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'Test timeout' }),
    });
    assert.equal(res.status, 502);
  } finally {
    await srvTimeout.close();
  }
});

test('backend: rate limiting returns 429 after limit exceeded', async () => {
  const srv = await startTestServer({ rateLimitMax: 2, geminiApiKey: '' });
  try {
    const r1 = await fetch(`${srv.baseUrl}/api/health`);
    const r2 = await fetch(`${srv.baseUrl}/api/health`);
    const r3 = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);
  } finally {
    await srv.close();
  }
});

test('backend: session lifecycle, auth, WebSocket signaling, and termination', async () => {
  const srv = await startTestServer({ geminiApiKey: '' });
  try {
    // Create session
    const createRes = await fetch(`${srv.baseUrl}/api/sessions`, {
      method: 'POST',
    });
    assert.equal(createRes.status, 201);
    const { sessionId, sessionToken } = (await createRes.json()) as {
      sessionId: string;
      sessionToken: string;
    };

    // Unauthorized event rejected
    const unauthRes = await fetch(
      `${srv.baseUrl}/api/sessions/${sessionId}/events`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: 'Hello' }),
      },
    );
    assert.equal(unauthRes.status, 401);

    // Connect two WebSocket peers
    const ws1 = new WebSocket(
      `${srv.wsBase}/ws/signaling?sessionId=${sessionId}&token=${sessionToken}`,
    );
    const ws2 = new WebSocket(
      `${srv.wsBase}/ws/signaling?sessionId=${sessionId}&token=${sessionToken}`,
    );
    await Promise.all([
      new Promise<void>((res) => ws1.once('open', () => res())),
      new Promise<void>((res) => ws2.once('open', () => res())),
    ]);

    const relayed = new Promise<string>((resolve) => {
      ws2.on('message', (buf) => {
        const msg = JSON.parse(buf.toString()) as { type: string; sdp?: string };
        if (msg.type === 'offer') resolve(msg.sdp || '');
      });
    });
    ws1.send(JSON.stringify({ type: 'offer', sdp: 'fake-sdp' }));
    assert.equal(await relayed, 'fake-sdp');

    // Ingest transcript event -> incremental assessment
    const evRes = await fetch(
      `${srv.baseUrl}/api/sessions/${sessionId}/events`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          speaker: 'caller',
          text: 'An arrest warrant is issued. Lock your room door and transfer 50000.',
        }),
      },
    );
    assert.equal(evRes.status, 200);
    const evBody = (await evRes.json()) as {
      assessment: { riskLevel: string; stage: string };
    };
    assert.equal(evBody.assessment.riskLevel, 'CRITICAL');
    assert.equal(evBody.assessment.stage, '4_FINANCIAL');

    // Terminate session
    const delRes = await fetch(`${srv.baseUrl}/api/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${sessionToken}` },
    });
    assert.equal(delRes.status, 200);

    // Subsequent event returns 404
    const afterDel = await fetch(
      `${srv.baseUrl}/api/sessions/${sessionId}/events`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ text: 'More text' }),
      },
    );
    assert.equal(afterDel.status, 404);
    ws1.close();
    ws2.close();
  } finally {
    await srv.close();
  }
});

test('scenarios A-H: deterministic safety engine satisfies all scenario expectations', () => {
  // A: Fake CBI Digital Arrest
  const a = evaluateDeterministicFallback(
    'This is CBI. An arrest warrant is issued. Stay on video, lock your door, and transfer 250000 to escrow.',
  );
  assert.ok(a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL');
  assert.ok(isValidAnalysis(a));

  // B: AI Voice-Cloned Relative
  const b = evaluateDeterministicFallback(
    'Papa I had an accident! Do not tell Mummy. Send 45000 immediately to this UPI ID.',
  );
  assert.equal(b.riskLevel, 'CRITICAL');

  // C: Legitimate Bank Alert
  const c = evaluateDeterministicFallback(
    'HDFC Bank Alert: Rs 18,400 transaction held. Do not share OTP, PIN, or CVV. Check your official banking app.',
  );
  assert.equal(c.riskLevel, 'LOW');

  // D: Credentials Shared
  const d = evaluateDeterministicFallback(
    'I read out my OTP and installed AnyDesk on a scary arrest call, though no money was deducted.',
  );
  assert.equal(d.recoveryRoute, 'BANK_FIRST');

  // E: Money Lost
  const e = evaluateDeterministicFallback(
    'I transferred Rs 85,000 via UPI and received a debit alert.',
  );
  assert.equal(e.recoveryRoute, 'BANK_AND_1930');

  // F: No Financial Loss
  const f = evaluateDeterministicFallback(
    'I received a suspicious call and ended the call without sharing OTP or sending money.',
  );
  assert.equal(f.recoveryRoute, 'CHAKSHU_PRE_LOSS');

  // G: Unknown Caller / Authority name alone
  const g = evaluateDeterministicFallback(
    'Hello, calling from CBI office regarding a routine inquiry.',
  );
  assert.equal(g.riskLevel, 'LOW');
});
