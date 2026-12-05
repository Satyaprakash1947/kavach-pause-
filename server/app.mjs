import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import {
  evaluateDeterministicFallback,
  isValidAnalysis,
} from './safetyFallback.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const SYSTEM_INSTRUCTION = `You are KavachPause, an AI Scam Intervention System focused on protecting users in India.
Analyze the provided call or message transcript and return strictly valid JSON matching the schema.

Critical safety rules:
1. Do NOT classify an authority or institution name alone (e.g., CBI, RBI, Police, Customs, HDFC, SBI) as proof of fraud. Escalate risk based on combinations of threats, artificial urgency, secrecy, isolation, credential/remote-access requests, and payment demands.
2. Never request real OTPs, PINs, passwords, CVVs, or banking credentials.
3. Never promise financial recovery or a guaranteed 60-minute recovery window.
4. Recovery routing rules:
   - CHAKSHU_PRE_LOSS: suspicious communication, no money lost and no credentials shared.
   - BANK_FIRST: credentials/OTP/remote-access shared, no known financial loss yet.
   - BANK_AND_1930: money lost or unauthorized debit.
5. Never claim absolute certainty about a suspected scam (use phrasing like "strongly indicates" or "consistent with" rather than "confirmed").
6. Keep calmVoiceScript reassuring, brief, and actionable.
7. Keep evidence excerpts exact quotes from the input transcript.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    stage: {
      type: 'STRING',
      enum: ['1_TRUST', '2_PRESSURE', '3_ISOLATION', '4_FINANCIAL', '5_RECOVERY'],
    },
    riskLevel: {
      type: 'STRING',
      enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    },
    scamPattern: { type: 'STRING' },
    summary: { type: 'STRING' },
    evidence: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          excerpt: { type: 'STRING' },
          signal: { type: 'STRING' },
          explanation: { type: 'STRING' },
        },
        required: ['excerpt', 'signal', 'explanation'],
      },
    },
    calmVoiceScript: { type: 'STRING' },
    recommendedActions: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    guardianMessage: { type: 'STRING' },
    recoveryRoute: {
      type: 'STRING',
      enum: ['CHAKSHU_PRE_LOSS', 'BANK_FIRST', 'BANK_AND_1930'],
    },
  },
  required: [
    'stage',
    'riskLevel',
    'scamPattern',
    'summary',
    'evidence',
    'calmVoiceScript',
    'recommendedActions',
    'guardianMessage',
    'recoveryRoute',
  ],
};

function sanitizeTranscript(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim();
}

export function createKavachServer(options = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const geminiTimeoutMs = options.geminiTimeoutMs ?? 15000;
  const rateLimitMax =
    options.rateLimitMax ?? Number(process.env.RATE_LIMIT_MAX || 60);
  const rateLimitWindowMs = options.rateLimitWindowMs ?? 60_000;
  const sessionTtlMs = options.sessionTtlMs ?? 30 * 60_000;
  const allowedOrigins = (
    options.allowedOrigins ??
    process.env.ALLOWED_ORIGINS ??
    ''
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // CORS restrictions (only allow configured origins in production, or localhost in dev)
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const isLocalDev = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(
        origin,
      );
      if (allowedOrigins.includes(origin) || (allowedOrigins.length === 0 && isLocalDev)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader(
          'Access-Control-Allow-Methods',
          'GET, POST, DELETE, OPTIONS',
        );
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization',
        );
      }
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    next();
  });

  // Sanitized request logging (never logs transcripts, OTPs, or API keys)
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (process.env.NODE_ENV !== 'test') {
        console.log(
          `${req.method} ${req.path} -> ${res.statusCode} (${Date.now() - start}ms)`,
        );
      }
    });
    next();
  });

  // In-memory rate limiter for /api/*
  const rateBuckets = new Map();
  app.use('/api', (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now - bucket.windowStart > rateLimitWindowMs) {
      rateBuckets.set(key, { windowStart: now, count: 1 });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > rateLimitMax) {
      return res.status(429).json({
        error: 'Rate limit exceeded. Please wait before retrying.',
      });
    }
    next();
  });

  // Ephemeral session store (transcripts are never persisted indefinitely)
  const sessions = new Map();
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [id, session] of sessions.entries()) {
      if (now > session.expiresAt) {
        for (const ws of session.clients) {
          ws.close(1000, 'Session expired');
        }
        sessions.delete(id);
      }
    }
  }, 60_000);
  cleanupInterval.unref?.();

  function requireSessionAuth(req, res, next) {
    const session = sessions.get(req.params.id);
    if (!session || Date.now() > session.expiresAt) {
      sessions.delete(req.params.id);
      return res.status(404).json({ error: 'Session not found or expired.' });
    }
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    if (!token || token !== session.token) {
      return res.status(401).json({ error: 'Unauthorized session token.' });
    }
    req.kavachSession = session;
    next();
  }

  app.get('/api/health', (_req, res) => {
    const apiKey = options.geminiApiKey ?? process.env.GEMINI_API_KEY;
    res.json({
      ok: true,
      geminiConfigured: Boolean(
        apiKey && apiKey !== 'your_gemini_api_key_here',
      ),
      sttProvider: {
        configured: false,
        mode: 'client-speech-recognition-or-manual',
      },
      webrtcSignaling: true,
    });
  });

  app.post('/api/analyze', async (req, res) => {
    const transcript = sanitizeTranscript(req.body?.transcript);
    if (!transcript) {
      return res.status(400).json({ error: 'Transcript is required.' });
    }
    if (transcript.length > 8000) {
      return res
        .status(400)
        .json({ error: 'Transcript exceeds 8000 character limit.' });
    }

    const apiKey = options.geminiApiKey ?? process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server — using basic safety fallback.',
      });
    }

    const model =
      options.geminiModel ??
      process.env.GEMINI_MODEL ??
      'gemini-3.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), geminiTimeoutMs);

      const upstream = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [
            {
              role: 'user',
              parts: [{ text: `Transcript:\n"""\n${transcript}\n"""` }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
      });

      clearTimeout(timer);

      if (!upstream.ok) {
        const errorMsg =
          upstream.status === 429
            ? 'Gemini rate limit reached — using basic safety fallback.'
            : `Gemini API returned status ${upstream.status} — using basic safety fallback.`;
        return res.status(502).json({ error: errorMsg });
      }

      const payload = await upstream.json();
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof rawText !== 'string') {
        return res.status(502).json({
          error:
            'Gemini returned an empty response — using basic safety fallback.',
        });
      }

      const parsed = JSON.parse(rawText);
      if (!isValidAnalysis(parsed)) {
        return res.status(502).json({
          error:
            'Gemini response failed schema validation — using basic safety fallback.',
        });
      }

      return res.json({ analysis: parsed });
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'AbortError'
          ? 'Gemini request timed out — using basic safety fallback.'
          : 'Gemini request failed — using basic safety fallback.';
      return res.status(502).json({ error: message });
    }
  });

  // Protected Voice / WebRTC Session Lifecycle
  app.post('/api/sessions', (_req, res) => {
    const sessionId = crypto.randomUUID();
    const token = crypto.randomBytes(24).toString('hex');
    const createdAt = Date.now();
    const expiresAt = createdAt + sessionTtlMs;

    sessions.set(sessionId, {
      id: sessionId,
      token,
      createdAt,
      expiresAt,
      transcriptBuffer: '',
      clients: new Set(),
    });

    res.status(201).json({
      sessionId,
      sessionToken: token,
      createdAt,
      expiresAt,
      wsPath: `/ws/signaling?sessionId=${sessionId}`,
    });
  });

  app.post('/api/sessions/:id/events', requireSessionAuth, (req, res) => {
    const text = sanitizeTranscript(req.body?.text);
    const speaker =
      typeof req.body?.speaker === 'string' && req.body.speaker.trim()
        ? req.body.speaker.trim().slice(0, 40)
        : 'caller';

    if (!text) {
      return res.status(400).json({ error: 'Event text is required.' });
    }

    const session = req.kavachSession;
    session.transcriptBuffer = session.transcriptBuffer
      ? `${session.transcriptBuffer} ${text}`.slice(-8000)
      : text.slice(-8000);

    const assessment = evaluateDeterministicFallback(
      session.transcriptBuffer,
      'Live session incremental safety assessment.',
    );

    const eventPayload = JSON.stringify({
      type: 'risk_update',
      speaker,
      assessment,
    });
    for (const client of session.clients) {
      if (client.readyState === 1) {
        client.send(eventPayload);
      }
    }

    res.json({ ok: true, assessment });
  });

  app.delete('/api/sessions/:id', requireSessionAuth, (req, res) => {
    const session = req.kavachSession;
    for (const client of session.clients) {
      client.close(1000, 'Session terminated by user');
    }
    session.transcriptBuffer = '';
    sessions.delete(req.params.id);
    res.json({ ok: true, terminated: true });
  });

  const isProd =
    process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  if (isProd) {
    const distDir = path.join(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/signaling' });

  wss.on('connection', (ws, req) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const sessionId = reqUrl.searchParams.get('sessionId') || '';
    const token =
      reqUrl.searchParams.get('token') ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7).trim()
        : '');

    const session = sessions.get(sessionId);
    if (!session || Date.now() > session.expiresAt || token !== session.token) {
      ws.close(4001, 'Unauthorized or invalid session');
      return;
    }

    session.clients.add(ws);
    ws.send(JSON.stringify({ type: 'connected', sessionId }));

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (
        !msg ||
        !['offer', 'answer', 'ice-candidate', 'ping'].includes(msg.type)
      ) {
        return;
      }
      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
        return;
      }
      const relay = JSON.stringify(msg);
      for (const peer of session.clients) {
        if (peer !== ws && peer.readyState === 1) {
          peer.send(relay);
        }
      }
    });

    ws.on('close', () => {
      session.clients.delete(ws);
    });
  });

  return { app, server, wss, sessions };
}
