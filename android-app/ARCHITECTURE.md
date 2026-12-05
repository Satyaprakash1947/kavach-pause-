# KavachPause Android — Phase 1 Architecture

## Overview
`android-app/` is an independent Kotlin + Jetpack Compose application that reuses the existing KavachPause Node.js/Express backend (`POST /api/analyze`, `GET /api/health`) and mirrors its deterministic safety fallback for offline/error resilience.

## Layers
- **UI (`ui/screens/*`, `ui/theme/Theme.kt`, `MainActivity.kt`)**:
  - Jetpack Compose + Material 3 dark navy/teal palette matching the web app.
  - Navigation Compose across `welcome`, `home`, `live`, `permissions`, `recovery`, and `settings`.
- **State (`ui/KavachViewModel.kt`)**:
  - `StateFlow<KavachUiState>` managing language, large text, backend URL, microphone status, transcript, loading state, and `AnalysisResult`.
- **Remote API (`data/remote/KavachApiService.kt`, `data/model/KavachModels.kt`)**:
  - Retrofit + OkHttp client calling `POST /api/analyze` with `{ "transcript": "..." }`.
  - Gemini API keys stay strictly on the Express backend.
- **Domain / Safety Fallback (`domain/SafetyFallback.kt`)**:
  - Validates `AnalysisDto` against allowed stages (`1_TRUST`..`5_RECOVERY`), risk levels (`LOW`..`CRITICAL`), and recovery routes (`CHAKSHU_PRE_LOSS`, `BANK_FIRST`, `BANK_AND_1930`).
  - Falls back to `SafetyFallback.analyzeLocally()` on network failure, timeout, HTTP error, or malformed JSON.
