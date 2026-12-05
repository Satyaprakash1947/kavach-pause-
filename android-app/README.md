# KavachPause — Native Android Companion (Phase 1)

Native Kotlin + Jetpack Compose + Material 3 Android application for **KavachPause — BREAK THE SPELL**.

> **Scope & Privacy Notice (Phase 1)**
> - Requests `RECORD_AUDIO` **only** when the user explicitly taps **Start Listening** (or grants permission on the Permission screen).
> - Never saves or uploads raw audio.
> - Does **not** access cellular or WhatsApp call audio.
> - Phase 1 does **not** implement CallScreeningService or live cellular call interception.

## Screens Included
1. **WelcomeScreen**: Product philosophy, privacy guarantees, and onboarding.
2. **SimpleHomeScreen**: Three giant primary actions (`I AM RECEIVING A SUSPICIOUS CALL`, `SOMEONE IS ASKING ME FOR MONEY`, `I THINK I HAVE BEEN SCAMMED`) with Text-to-Speech and 1930 dialer.
3. **LiveProtectionScreen**: Explicit mic permission handling, `SpeechRecognizer` live transcription, editable transcript, and **Analyze Conversation** connected to `/api/analyze` with deterministic fallback.
4. **PermissionScreen**: Clear explanation of microphone usage and privacy boundaries.
5. **RecoveryCentreScreen**: Indian cybercrime routing (`CHAKSHU_PRE_LOSS`, `BANK_FIRST`, `BANK_AND_1930`) with `1930`, `sancharsaathi.gov.in/sfc/`, and `cybercrime.gov.in`.
6. **SettingsScreen**: 6 languages (`English`, `हिन्दी`, `ಕನ್ನಡ`, `বাংলা`, `தமிழ்`, `తెలుగు`), Large Text toggle, and configurable backend URL.

## Build & Install Debug APK

### Prerequisites
- Android Studio (Ladybug or newer) with **JDK 17** and **Android SDK Platform 35**
- Optional: KavachPause backend running locally (`npm start` on port `3001`) or deployed on Render

### Option A: Android Studio (Recommended)
1. Open `C:\Users\Lenovo\.gemini\antigravity\scratch\kavach-pause\android-app` in **Android Studio**.
2. Wait for Gradle Sync to download dependencies and generate the Gradle wrapper.
3. Connect an Android phone with **Developer Options → USB Debugging** enabled (or start an Android Emulator).
4. Click **Run ▶** (or **Build → Build Bundle(s) / APK(s) → Build APK(s)**) to build `app/build/outputs/apk/debug/app-debug.apk`.

### Option B: Command Line (Gradle + ADB)
```powershell
cd C:\Users\Lenovo\.gemini\antigravity\scratch\kavach-pause\android-app
gradle test
gradle assembleDebug
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

### Connecting to the Backend
- **Android Emulator**: Default `http://10.0.2.2:3001/` reaches `localhost:3001` on your PC.
- **Physical Phone**: Open **Settings** in the app and set Backend URL to your deployed Render URL or your PC's LAN IP (`http://<PC-IP>:3001/`).
