import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const app = express();
app.use(express.json({ limit: '64kb' }));

const VALID_STAGES = new Set([
  '1_TRUST',
  '2_PRESSURE',
  '3_ISOLATION',
  '4_FINANCIAL',
  '5_RECOVERY',
]);
const VALID_RISKS = new Set(['LOW', 'MODERATE', 'HIGH', 'CRITICAL']);
const VALID_ROUTES = new Set([
  'CHAKSHU_PRE_LOSS',
  'BANK_FIRST',
  'BANK_AND_1930',
]);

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

function isValidAnalysis(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (!VALID_STAGES.has(obj.stage)) return false;
  if (!VALID_RISKS.has(obj.riskLevel)) return false;
  if (!VALID_ROUTES.has(obj.recoveryRoute)) return false;
  if (
    typeof obj.scamPattern !== 'string' ||
    !obj.scamPattern.trim() ||
    typeof obj.summary !== 'string' ||
    !obj.summary.trim() ||
    typeof obj.calmVoiceScript !== 'string' ||
    !obj.calmVoiceScript.trim() ||
    typeof obj.guardianMessage !== 'string' ||
    !obj.guardianMessage.trim()
  ) {
    return false;
  }
  if (!Array.isArray(obj.evidence) || !Array.isArray(obj.recommendedActions)) {
    return false;
  }
  for (const item of obj.evidence) {
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.excerpt !== 'string' ||
      !item.excerpt.trim() ||
      typeof item.signal !== 'string' ||
      !item.signal.trim() ||
      typeof item.explanation !== 'string' ||
      !item.explanation.trim()
    ) {
      return false;
    }
  }
  const validActions = obj.recommendedActions.filter(
    (a) => typeof a === 'string' && a.trim().length > 0,
  );
  if (validActions.length === 0) return false;
  return true;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here',
    ),
  });
});

app.post('/api/analyze', async (req, res) => {
  const transcript =
    typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';

  if (!transcript) {
    return res.status(400).json({ error: 'Transcript is required.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server — using basic safety fallback.',
    });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const upstream = await fetch(endpoint, {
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
        error: 'Gemini returned an empty response — using basic safety fallback.',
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

const isProd =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

if (isProd) {
  const distDir = path.join(rootDir, 'dist');
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`KavachPause API server listening on http://localhost:${port}`);
});
