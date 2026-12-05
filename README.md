# KavachPause — BREAK THE SPELL

**Tagline:** *Pause before you panic or pay.*

KavachPause is a lightweight, multilingual AI scam intervention assistant built to interrupt coercive social-engineering calls and messages before financial or credential harm occurs.

## Components
1. **React + TypeScript PWA (`src/`, `public/`)**:
   - Mobile-first dark navy/teal interface with **Simple Mode** (3 giant primary actions, large text, screen-reader labels) and **Standard Mode**.
   - 6 reviewed safety languages: English, Hindi, Kannada, Bengali, Tamil, and Telugu.
   - Five-stage intervention state machine (`1_TRUST`, `2_PRESSURE`, `3_ISOLATION`, `4_FINANCIAL`, `5_RECOVERY`), Calm Voice Script, Guardian Ping, Indian Recovery Routing (`CHAKSHU_PRE_LOSS`, `BANK_FIRST`, `BANK_AND_1930`), 4 deterministic demo presets, and **Live Call Demo** (live microphone simulation).
   - Offline PWA app-shell caching (`public/sw.js`) with honest offline status.
2. **Express + WebSocket Backend (`server/`)**:
   - Server-side Gemini analysis (`POST /api/analyze`) with strict JSON schema validation, rate limiting, CORS restrictions, and sanitized logging.
   - Ephemeral protected voice sessions (`POST /api/sessions`, `POST /api/sessions/:id/events`, `DELETE /api/sessions/:id`) and WebRTC signaling (`WS /ws/signaling`).
3. **Native Android Companion (`android-app/`)**:
   - Kotlin + Jetpack Compose + Material 3 app with 6 screens, Retrofit backend connectivity, deterministic local fallback, explicit `RECORD_AUDIO` handling, and `KavachCallScreeningService` for fast local call-metadata screening.

## Quick Start (Web + Backend)
```powershell
cp .env.example .env
# Add GEMINI_API_KEY in .env (optional; deterministic fallback works without it)
npm install
npm run dev
```

### Build & Test
```powershell
npx tsc --noEmit
npm run build
npm test
npm start
```

### Native Android Setup
See [android-app/README.md](android-app/README.md) for Android Studio / Gradle build and USB debugging installation steps.

### Production Deployment (Render)
Includes [render.yaml](render.yaml) (`npm install --include=dev && npm run build`, `npm start`). Set `GEMINI_API_KEY` in Render environment variables.
