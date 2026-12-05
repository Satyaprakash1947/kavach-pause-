# KavachPause Architecture & Platform Feasibility

## System Architecture
```text
Android (Kotlin / Compose) & React PWA
        |  HTTPS (/api/*) + WSS (/ws/signaling)
Node.js / Express Backend
  ├── /api/analyze   -> Gemini (gemini-3.5-flash-lite) + strict JSON schema
  ├── /api/sessions  -> Ephemeral session store + incremental fallback checks
  └── /ws/signaling  -> Authenticated WebRTC signaling relay
```

## Five-Stage Intervention State Machine
1. `1_TRUST`: Authority or familiarity hook (authority name alone never triggers `HIGH`/`CRITICAL`).
2. `2_PRESSURE`: Artificial urgency, arrest threats, or emergency panic.
3. `3_ISOLATION`: Secrecy demands, staying on video, or forbidding family contact.
4. `4_FINANCIAL`: Credential/OTP, remote-access app, or payment/escrow demand.
5. `5_RECOVERY`: Pause & Recovery routed to `CHAKSHU_PRE_LOSS`, `BANK_FIRST`, or `BANK_AND_1930`.

## Android & iOS Cellular Call Restrictions
- **Android (`CallScreeningService`)**: Can inspect incoming caller number and network verification status (`callerNumberVerificationStatus`) within a 5-second callback. It **cannot** access cellular call audio or call transcripts. KavachPause uses fast local metadata checks (`CallScreeningEngine.kt`) and never calls Gemini inside `onScreenCall`.
- **iOS (`CallKit` & `CXCallDirectoryExtension`)**: Apple's Call Directory Extension can provide offline caller-ID labels and block lists, and CallKit integrates VoIP calls. Apple does **not** grant third-party apps access to cellular call audio.
- **Legitimate Live Audio Path**: Real-time voice analysis works through explicit user-started **microphone simulation** (`RECORD_AUDIO` / `getUserMedia`) or **KavachPause WebRTC sessions**, never covert cellular call interception.
