# KavachPause API Documentation

Base URL: `http://localhost:3001` (dev) or your deployed Render URL.

## 1. `GET /api/health`
Returns server readiness and configuration status.
```json
{
  "ok": true,
  "geminiConfigured": true,
  "sttProvider": {
    "configured": false,
    "mode": "client-speech-recognition-or-manual"
  },
  "webrtcSignaling": true
}
```

## 2. `POST /api/analyze`
Analyzes a transcript using Gemini (`gemini-3.5-flash-lite`) with strict JSON schema validation.
- **Request:** `{ "transcript": "string (1..8000 chars)" }`
- **Success (`200`):** `{ "analysis": { stage, riskLevel, scamPattern, summary, evidence, calmVoiceScript, recommendedActions, guardianMessage, recoveryRoute } }`
- **Validation Error (`400`):** `{ "error": "Transcript is required." }`
- **AI Unavailable / Timeout / Invalid Schema (`502` / `503`):** `{ "error": "..." }` — clients immediately use the deterministic local safety fallback.

## 3. Protected Voice Session Lifecycle
- `POST /api/sessions` → `201 Created`: `{ sessionId, sessionToken, createdAt, expiresAt, wsPath }`
- `POST /api/sessions/:id/events` (Header `Authorization: Bearer <sessionToken>`)
  - **Request:** `{ "speaker": "caller", "text": "..." }`
  - **Response (`200`):** `{ "ok": true, "assessment": { ... } }` (also broadcasts `risk_update` to connected WebSocket peers)
- `DELETE /api/sessions/:id` (Header `Authorization: Bearer <sessionToken>`) → `200 OK`: `{ "ok": true, "terminated": true }` and purges the ephemeral transcript buffer.

## 4. `WS /ws/signaling?sessionId=<id>&token=<sessionToken>`
Authenticated WebSocket relay for WebRTC `offer`, `answer`, `ice-candidate`, and `ping` messages between session peers.
