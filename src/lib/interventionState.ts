import { DEMO_PRESETS } from '../data/presets.ts';
import type { AnalysisResult, DemoPreset, RecoveryRouteId, StageId } from '../types/kavach.ts';

export interface DemoStepperState {
  presetId: string;
  stepIndex: number;
}

export interface InterventionAppState {
  demoStepper: DemoStepperState | null;
  transcript: string;
  analysis: AnalysisResult | null;
  isAnalysisStale: boolean;
  recoveryRouteOverride: RecoveryRouteId | null;
}

export function createInitialInterventionState(): InterventionAppState {
  const initialPreset = DEMO_PRESETS[0];
  return {
    demoStepper: { presetId: initialPreset.id, stepIndex: 0 },
    transcript: initialPreset.steps[0].transcript,
    analysis: null,
    isAnalysisStale: false,
    recoveryRouteOverride: null,
  };
}

export function getActivePreset(state: InterventionAppState): DemoPreset | null {
  if (!state.demoStepper) return null;
  return DEMO_PRESETS.find((p) => p.id === state.demoStepper!.presetId) ?? null;
}

export function selectDemoPreset(
  presetId: string,
  stepIndex = 0,
): InterventionAppState | null {
  const preset = DEMO_PRESETS.find((p) => p.id === presetId);
  if (!preset) return null;
  const boundedIdx = Math.max(0, Math.min(stepIndex, preset.steps.length - 1));
  return {
    demoStepper: { presetId: preset.id, stepIndex: boundedIdx },
    transcript: preset.steps[boundedIdx].transcript,
    analysis: null,
    isAnalysisStale: false,
    recoveryRouteOverride: null,
  };
}

export function stepDemoPreset(
  state: InterventionAppState,
  nextStepIndex: number,
): InterventionAppState {
  const preset = getActivePreset(state);
  if (!preset) return state;
  const boundedIdx = Math.max(0, Math.min(nextStepIndex, preset.steps.length - 1));
  return {
    demoStepper: { presetId: preset.id, stepIndex: boundedIdx },
    transcript: preset.steps[boundedIdx].transcript,
    analysis: null,
    isAnalysisStale: false,
    recoveryRouteOverride: null,
  };
}

export function updateTranscriptState(
  state: InterventionAppState,
  nextTranscript: string,
): InterventionAppState {
  const hasText = nextTranscript.trim().length > 0;
  if (!hasText) {
    return {
      demoStepper: null,
      transcript: nextTranscript,
      analysis: null,
      isAnalysisStale: false,
      recoveryRouteOverride: null,
    };
  }

  return {
    demoStepper: null,
    transcript: nextTranscript,
    analysis: state.analysis,
    isAnalysisStale: state.analysis !== null || state.demoStepper !== null,
    recoveryRouteOverride: state.recoveryRouteOverride,
  };
}

export function applyAnalysisSuccess(
  state: InterventionAppState,
  result: AnalysisResult,
): InterventionAppState {
  return {
    ...state,
    analysis: result,
    isAnalysisStale: false,
    recoveryRouteOverride: null,
  };
}

export function selectRecoveryRouteState(
  state: InterventionAppState,
  routeId: RecoveryRouteId,
): InterventionAppState {
  return {
    ...state,
    recoveryRouteOverride: routeId,
  };
}

export interface DisplayedIntervention {
  stage: StageId;
  result: AnalysisResult | null;
  recoveryRoute: RecoveryRouteId;
}

export function getDisplayedIntervention(
  state: InterventionAppState,
): DisplayedIntervention {
  // 1. Live / fallback analysis takes precedence when present and fresh
  if (state.analysis && !state.isAnalysisStale) {
    const recoveryRoute =
      state.recoveryRouteOverride ?? state.analysis.recoveryRoute;
    const stage = state.recoveryRouteOverride ? '5_RECOVERY' : state.analysis.stage;
    return {
      stage,
      result: { ...state.analysis, recoveryRoute, stage },
      recoveryRoute,
    };
  }

  // 2. Otherwise, if a demo preset is active and transcript has not been edited
  const preset = getActivePreset(state);
  if (preset && state.demoStepper && !state.isAnalysisStale) {
    const step = preset.steps[state.demoStepper.stepIndex];
    const recoveryRoute =
      state.recoveryRouteOverride ?? step.analysis.recoveryRoute;
    const stage = state.recoveryRouteOverride ? '5_RECOVERY' : step.stage;
    return {
      stage,
      result: {
        ...step.analysis,
        source: 'preset',
        recoveryRoute,
        stage,
      },
      recoveryRoute,
    };
  }

  // 3. Stale or empty transcript: reset stage to 1_TRUST and keep any stale analysis separate
  const fallbackRoute =
    state.recoveryRouteOverride ??
    state.analysis?.recoveryRoute ??
    'CHAKSHU_PRE_LOSS';
  return {
    stage: state.recoveryRouteOverride ? '5_RECOVERY' : '1_TRUST',
    result: state.analysis,
    recoveryRoute: fallbackRoute,
  };
}
