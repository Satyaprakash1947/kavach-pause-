import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGUAGES, TRANSLATIONS } from '../src/data/i18n.ts';
import { DEMO_PRESETS } from '../src/data/presets.ts';
import { RECOVERY_ROUTES } from '../src/data/recovery.ts';
import {
  applyAnalysisSuccess,
  createInitialInterventionState,
  getDisplayedIntervention,
  selectDemoPreset,
  stepDemoPreset,
  updateTranscriptState,
} from '../src/lib/interventionState.ts';
import {
  appendFinalTranscript,
  composeLiveDisplayTranscript,
  detectLiveCallCapabilities,
  startMicCaptureCheck,
  SYNTHETIC_LIVE_SCENARIOS,
} from '../src/lib/liveCall.ts';
import { runSafetyFallback } from '../src/lib/safetyFallback.ts';
import { validateAnalysisPayload } from '../src/lib/validation.ts';

test('authority name alone never triggers HIGH or CRITICAL risk', () => {
  const cbiOnly = runSafetyFallback(
    'Hello, this is Inspector Sharma calling from CBI Mumbai regarding a routine verification.',
  );
  assert.equal(cbiOnly.riskLevel, 'LOW');
  assert.equal(cbiOnly.source, 'fallback');

  const bankOnly = runSafetyFallback(
    'This is HDFC Bank Fraud Monitoring calling about your recent card activity.',
  );
  assert.equal(bankOnly.riskLevel, 'LOW');
});

test('legitimate bank alert with anti-OTP warning stays LOW risk at Stage 1', () => {
  const alert = runSafetyFallback(
    'HDFC Bank Alert: ₹18,400 transaction held. Do not share OTP, PIN, or CVV with anyone. Check your official banking app.',
  );
  assert.equal(alert.riskLevel, 'LOW');
  assert.equal(alert.stage, '1_TRUST');
  assert.equal(alert.recoveryRoute, 'CHAKSHU_PRE_LOSS');
});

test('fake CBI digital arrest combination escalates to CRITICAL with exact excerpts', () => {
  const transcript =
    'An arrest warrant has been issued in your name. Stay on Skype video with your camera on, lock your room door, and do not speak to your family. Transfer ₹2,50,000 immediately to this government escrow account.';
  const res = runSafetyFallback(transcript);
  assert.equal(res.riskLevel, 'CRITICAL');
  assert.equal(res.stage, '4_FINANCIAL');
  assert.ok(res.evidence.length >= 2);
  for (const ev of res.evidence) {
    assert.ok(
      transcript.includes(ev.excerpt),
      `Expected exact transcript excerpt, got: ${ev.excerpt}`,
    );
  }
});

test('AI voice-cloned relative emergency escalates to CRITICAL', () => {
  const transcript =
    'Papa I met with a bad road accident and police are taking me to the station! Do not tell Mummy or anyone at home. Send ₹45,000 immediately to this UPI ID.';
  const res = runSafetyFallback(transcript);
  assert.equal(res.riskLevel, 'CRITICAL');
  assert.equal(res.stage, '4_FINANCIAL');
});

test('recovery routing distinguishes no loss, credentials shared, and money lost', () => {
  const noLoss = runSafetyFallback(
    'I received a suspicious Customs call, hung up, did not share any OTP, and no money was lost.',
  );
  assert.equal(noLoss.recoveryRoute, 'CHAKSHU_PRE_LOSS');

  const credsShared = runSafetyFallback(
    'I read out my OTP and installed AnyDesk on my phone, though no money has been deducted yet.',
  );
  assert.equal(credsShared.recoveryRoute, 'BANK_FIRST');

  const moneyLost = runSafetyFallback(
    'I transferred ₹85,000 via UPI 15 minutes ago and received a debit SMS.',
  );
  assert.equal(moneyLost.recoveryRoute, 'BANK_AND_1930');
  assert.equal(moneyLost.stage, '5_RECOVERY');
});

test('recovery routes never promise guaranteed recovery or 60-minute window', () => {
  for (const route of Object.values(RECOVERY_ROUTES)) {
    const combined = `${route.whenToUse} ${route.steps.join(' ')} ${route.disclaimer}`;
    assert.doesNotMatch(combined, /\b(60[- ]minute|guaranteed recovery|promise)\b/i);
  }
});

test('validateAnalysisPayload rejects malformed AI output and accepts valid output', () => {
  assert.equal(validateAnalysisPayload(null), null);
  assert.equal(validateAnalysisPayload({ stage: 'INVALID' }), null);
  assert.equal(
    validateAnalysisPayload({
      stage: '2_PRESSURE',
      riskLevel: 'HIGH',
      scamPattern: 'Urgency',
      summary: 'Summary',
      evidence: [],
      calmVoiceScript: 'Breathe.',
      recommendedActions: [],
      guardianMessage: 'Help',
      recoveryRoute: 'CHAKSHU_PRE_LOSS',
    }),
    null,
  );

  const valid = validateAnalysisPayload({
    stage: '2_PRESSURE',
    riskLevel: 'HIGH',
    scamPattern: 'Urgency',
    summary: 'Summary',
    evidence: [
      {
        excerpt: 'within 30 minutes',
        signal: 'Urgency',
        explanation: 'Artificial deadline',
      },
    ],
    calmVoiceScript: 'Take a breath.',
    recommendedActions: ['Hang up immediately.'],
    guardianMessage: 'Please call me.',
    recoveryRoute: 'CHAKSHU_PRE_LOSS',
  });
  assert.ok(valid);
  assert.equal(valid.stage, '2_PRESSURE');
});

test('all 4 demo presets and 6 scenarios are well-formed', () => {
  assert.equal(DEMO_PRESETS.length, 4);
  const recoveryPreset = DEMO_PRESETS.find((p) => p.id === 'recovery-scenarios');
  assert.ok(recoveryPreset);
  assert.equal(recoveryPreset.steps.length, 3);
  assert.deepEqual(
    recoveryPreset.steps.map((s) => s.analysis.recoveryRoute),
    ['CHAKSHU_PRE_LOSS', 'BANK_FIRST', 'BANK_AND_1930'],
  );
});

test('regression: switching presets and analyzing keeps stage, risk, and stepper synchronized', () => {
  // 1. Select AI Voice-Cloned Relative and advance to Stage 3 (3_ISOLATION)
  let state = selectDemoPreset('ai-voice-clone-relative', 0)!;
  assert.ok(state);
  state = stepDemoPreset(state, 2);
  let displayed = getDisplayedIntervention(state);
  assert.equal(state.demoStepper?.stepIndex, 2);
  assert.equal(displayed.stage, '3_ISOLATION');
  assert.equal(displayed.result?.riskLevel, 'CRITICAL');

  // 2. Switch to Legitimate Bank Alert -> resets stepper to 0 and Stage 1
  state = selectDemoPreset('legit-bank-alert', 0)!;
  displayed = getDisplayedIntervention(state);
  assert.equal(state.demoStepper?.presetId, 'legit-bank-alert');
  assert.equal(state.demoStepper?.stepIndex, 0);
  assert.equal(displayed.stage, '1_TRUST');
  assert.equal(displayed.result?.riskLevel, 'LOW');

  // 3. Analyze legitimate bank alert -> LOW RISK and Stage 1
  const legitAnalysis = runSafetyFallback(state.transcript);
  state = applyAnalysisSuccess(state, legitAnalysis);
  displayed = getDisplayedIntervention(state);
  assert.equal(displayed.stage, '1_TRUST');
  assert.equal(displayed.result?.riskLevel, 'LOW');
  assert.equal(displayed.result?.source, 'fallback');

  // 4. Switch to Fake CBI Digital Arrest -> resets to initial demo state (no stale analysis)
  state = selectDemoPreset('cbi-digital-arrest', 0)!;
  displayed = getDisplayedIntervention(state);
  assert.equal(state.analysis, null);
  assert.equal(state.demoStepper?.presetId, 'cbi-digital-arrest');
  assert.equal(state.demoStepper?.stepIndex, 0);
  assert.equal(displayed.stage, '1_TRUST');
  assert.equal(displayed.result?.source, 'preset');

  // 5. Step to Stage 4 and analyze it -> CRITICAL risk and Stage 4
  state = stepDemoPreset(state, 3);
  const cbiAnalysis = runSafetyFallback(state.transcript);
  state = applyAnalysisSuccess(state, cbiAnalysis);
  displayed = getDisplayedIntervention(state);
  assert.equal(displayed.stage, '4_FINANCIAL');
  assert.equal(displayed.result?.riskLevel, 'CRITICAL');
});

test('editing or clearing transcript invalidates stale analysis', () => {
  let state = createInitialInterventionState();
  state = applyAnalysisSuccess(
    state,
    runSafetyFallback('Stay on video, lock your door, transfer 50000 now'),
  );
  assert.equal(state.isAnalysisStale, false);

  // Editing marks analysis stale and detaches demoStepper
  state = updateTranscriptState(state, 'Actually just checking my balance');
  assert.equal(state.isAnalysisStale, true);
  assert.equal(state.demoStepper, null);
  assert.equal(getDisplayedIntervention(state).stage, '1_TRUST');

  // Clearing resets analysis and stage cleanly
  state = updateTranscriptState(state, '   ');
  assert.equal(state.analysis, null);
  assert.equal(state.isAnalysisStale, false);
  assert.equal(getDisplayedIntervention(state).result, null);
  assert.equal(getDisplayedIntervention(state).stage, '1_TRUST');
});

test('live call: transcript accumulation combines final and interim text cleanly', () => {
  let committed = '';
  committed = appendFinalTranscript(committed, 'Hello this is CBI');
  committed = appendFinalTranscript(committed, '   stay on video  ');
  assert.equal(committed, 'Hello this is CBI stay on video');

  const display = composeLiveDisplayTranscript(committed, 'lock your door');
  assert.equal(display, 'Hello this is CBI stay on video lock your door');
});

test('live call: permission denied never pretends to listen', async () => {
  const deniedErr = new Error('Permission denied');
  deniedErr.name = 'NotAllowedError';

  const result = await startMicCaptureCheck({
    getUserMedia: async () => {
      throw deniedErr;
    },
    SpeechRecognitionCtor: null,
  });

  assert.equal(result.outcome.ok, false);
  assert.equal(result.outcome.permissionStatus, 'denied');
  assert.equal(result.stream, null);
});

test('live call: unsupported browser or missing speech API stops stream and reports unsupported', async () => {
  assert.deepEqual(detectLiveCallCapabilities({}, {}), {
    hasMediaDevices: false,
    hasSpeechRecognition: false,
  });

  const noMedia = await startMicCaptureCheck({
    getUserMedia: undefined,
    SpeechRecognitionCtor: null,
  });
  assert.equal(noMedia.outcome.ok, false);
  assert.equal(noMedia.outcome.permissionStatus, 'unsupported');

  let trackStopped = false;
  const fakeStream = {
    getTracks: () => [{ stop: () => { trackStopped = true; } }],
  } as unknown as MediaStream;

  const noSpeech = await startMicCaptureCheck({
    getUserMedia: async () => fakeStream,
    SpeechRecognitionCtor: null,
  });
  assert.equal(noSpeech.outcome.ok, false);
  assert.equal(noSpeech.outcome.permissionStatus, 'unsupported');
  assert.equal(trackStopped, true);
  assert.equal(noSpeech.stream, null);
});

test('live call: synthetic scam and legitimate bank simulations hand off to existing pipeline', () => {
  const scamScenario = SYNTHETIC_LIVE_SCENARIOS.find((s) => s.id === 'scam')!;
  const legitScenario = SYNTHETIC_LIVE_SCENARIOS.find((s) => s.id === 'legit')!;

  let scamTranscript = '';
  for (const line of scamScenario.lines) {
    scamTranscript = appendFinalTranscript(scamTranscript, line);
  }
  let state = updateTranscriptState(createInitialInterventionState(), scamTranscript);
  state = applyAnalysisSuccess(state, runSafetyFallback(scamTranscript));
  const scamDisplayed = getDisplayedIntervention(state);
  assert.equal(scamDisplayed.result?.riskLevel, 'CRITICAL');
  assert.equal(scamDisplayed.stage, '4_FINANCIAL');

  let legitTranscript = '';
  for (const line of legitScenario.lines) {
    legitTranscript = appendFinalTranscript(legitTranscript, line);
  }
  state = updateTranscriptState(state, legitTranscript);
  state = applyAnalysisSuccess(state, runSafetyFallback(legitTranscript));
  const legitDisplayed = getDisplayedIntervention(state);
  assert.equal(legitDisplayed.result?.riskLevel, 'LOW');
  assert.equal(legitDisplayed.stage, '1_TRUST');
});

test('i18n: all 6 languages provide complete Simple Mode and offline safety copy', () => {
  assert.equal(LANGUAGES.length, 6);
  for (const lang of LANGUAGES) {
    const copy = TRANSLATIONS[lang.code];
    assert.ok(copy, `Missing translations for ${lang.code}`);
    assert.ok(copy.offlineBanner.trim().length > 0);
    assert.ok(copy.familyAlertMessage.trim().length > 0);
    for (const key of ['suspiciousCall', 'askingForMoney', 'scammed'] as const) {
      const scenario = copy.scenarios[key];
      assert.ok(scenario.buttonTitle.trim().length > 0);
      assert.ok(scenario.spokenScript.trim().length > 0);
      assert.ok(scenario.steps.length >= 4);
    }
  }
});
