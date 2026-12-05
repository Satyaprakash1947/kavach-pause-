import {
  ArrowDown,
  CheckSquare,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Lock,
  Mic,
  Shield,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { CalmVoiceCard } from './components/CalmVoiceCard';
import { EvidenceCards } from './components/EvidenceCards';
import { GuardianPingCard } from './components/GuardianPingCard';
import { RecoveryActionCard } from './components/RecoveryActionCard';
import { RiskSummaryCard } from './components/RiskSummaryCard';
import { SimpleMode } from './components/SimpleMode';
import { StageProgress } from './components/StageProgress';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from './data/i18n';
import { DEMO_PRESETS } from './data/presets';

const LiveCallDemo = lazy(() =>
  import('./components/LiveCallDemo').then((m) => ({
    default: m.LiveCallDemo,
  })),
);
import { STAGES } from './data/recovery';
import {
  applyAnalysisSuccess,
  createInitialInterventionState,
  getActivePreset,
  getDisplayedIntervention,
  selectDemoPreset,
  selectRecoveryRouteState,
  stepDemoPreset,
  updateTranscriptState,
  type InterventionAppState,
} from './lib/interventionState';
import { runSafetyFallback } from './lib/safetyFallback';
import { validateAnalysisPayload } from './lib/validation';
import type { RecoveryRouteId, StageId } from './types/kavach';

export function App() {
  const [state, setState] = useState<InterventionAppState>(
    createInitialInterventionState,
  );
  const [uiMode, setUiMode] = useState<'standard' | 'simple'>('standard');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [largeText, setLargeText] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [workspaceMode, setWorkspaceMode] = useState<'transcript' | 'live'>(
    'transcript',
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const transcriptRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const activePreset = getActivePreset(state);
  const displayed = getDisplayedIntervention(state);
  const activePresetId = state.demoStepper?.presetId ?? null;
  const presetStepIdx = state.demoStepper?.stepIndex ?? 0;

  const handleSelectPreset = (presetId: string, stepIdx = 0) => {
    const next = selectDemoPreset(presetId, stepIdx);
    if (next) setState(next);
  };

  const handleStepDemo = (nextIdx: number) => {
    setState((prev) => stepDemoPreset(prev, nextIdx));
  };

  const handleSelectStage = (stage: StageId) => {
    if (!activePreset) return;
    const matchingIdx = activePreset.steps.findIndex((s) => s.stage === stage);
    if (matchingIdx !== -1) {
      handleStepDemo(matchingIdx);
    }
  };

  const handleTranscriptChange = (value: string) => {
    setState((prev) => updateTranscriptState(prev, value));
  };

  const analyzeTranscriptText = async (rawTranscript: string) => {
    const trimmed = rawTranscript.trim();
    if (!trimmed) return;

    if (isOffline) {
      setState((prev) =>
        applyAnalysisSuccess(
          prev,
          runSafetyFallback(trimmed, TRANSLATIONS[language].offlineBanner),
        ),
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: trimmed }),
      });

      const data = (await response.json().catch(() => null)) as {
        analysis?: unknown;
        error?: string;
      } | null;

      if (!response.ok || !data?.analysis) {
        const reason =
          data?.error ||
          `Server returned ${response.status} — using basic safety fallback.`;
        setState((prev) =>
          applyAnalysisSuccess(prev, runSafetyFallback(trimmed, reason)),
        );
        return;
      }

      const validated = validateAnalysisPayload(data.analysis);
      if (!validated) {
        setState((prev) =>
          applyAnalysisSuccess(
            prev,
            runSafetyFallback(
              trimmed,
              'AI response failed schema validation — using basic safety fallback.',
            ),
          ),
        );
        return;
      }

      setState((prev) =>
        applyAnalysisSuccess(prev, {
          ...validated,
          source: 'gemini',
        }),
      );
    } catch {
      setState((prev) =>
        applyAnalysisSuccess(
          prev,
          runSafetyFallback(
            trimmed,
            'Could not reach /api/analyze — using basic safety fallback.',
          ),
        ),
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = () => {
    void analyzeTranscriptText(state.transcript);
  };

  const handleLiveAnalyzeHandoff = (liveTranscript: string) => {
    setState((prev) => updateTranscriptState(prev, liveTranscript));
    void analyzeTranscriptText(liveTranscript);
  };

  const handleChangeRecoveryRoute = (recoveryRoute: RecoveryRouteId) => {
    setState((prev) => selectRecoveryRouteState(prev, recoveryRoute));
  };

  const focusTranscript = () => {
    setWorkspaceMode('transcript');
    setTimeout(() => {
      transcriptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      transcriptRef.current?.focus();
    }, 50);
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.12),transparent_55%)] text-slate-100">
      {/* Header Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <a href="#protection" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-500/15 text-teal-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-100">
                  KavachPause
                </span>
                <span className="hidden rounded-md border border-teal-500/30 bg-teal-950/60 px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-teal-300 sm:inline-block">
                  BREAK THE SPELL
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                AI Scam Intervention System
              </p>
            </div>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-xs font-medium text-slate-300 md:flex"
          >
            <a
              href="#protection"
              className="transition-colors hover:text-teal-300"
            >
              Home / Protection
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-teal-300"
            >
              How it works
            </a>
            <a
              href="#safety-resources"
              className="transition-colors hover:text-teal-300"
            >
              Safety resources
            </a>
            <a href="#about" className="transition-colors hover:text-teal-300">
              About
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <label htmlFor="lang-select" className="sr-only">
              Select language
            </label>
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-teal-400" />
              <select
                id="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="min-h-[40px] rounded-xl border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-2.5 text-xs font-semibold text-slate-100 focus:border-teal-400 focus:outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() =>
                setUiMode((prev) =>
                  prev === 'standard' ? 'simple' : 'standard',
                )
              }
              aria-pressed={uiMode === 'simple'}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                uiMode === 'simple'
                  ? 'border-teal-400 bg-teal-500 text-slate-950'
                  : 'border-slate-700 bg-slate-900 text-teal-300 hover:bg-slate-800'
              }`}
            >
              {uiMode === 'simple' ? 'Standard Mode' : 'Simple Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-3 pb-16 pt-5 sm:px-4 sm:pt-8">
        {isOffline && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-950/50 px-4 py-3 text-xs font-medium text-amber-100"
          >
            <WifiOff className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{TRANSLATIONS[language].offlineBanner}</span>
          </div>
        )}

        {uiMode === 'simple' ? (
          <SimpleMode
            language={language}
            largeText={largeText}
            onToggleLargeText={() => setLargeText((v) => !v)}
          />
        ) : (
          <>
        {/* Hero Section */}
        <section
          aria-label="KavachPause overview"
          className="rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900/95 to-slate-900/60 p-6 shadow-xl shadow-black/30 sm:p-8"
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-950/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              Break the Spell • Calm Scam Intervention
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Pause before you panic or pay.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              AI-powered scam intervention that detects manipulation signals,
              interrupts coercive pressure and helps people verify before they
              act.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={focusTranscript}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-teal-400"
              >
                <Sparkles className="h-4 w-4" />
                Analyze a Suspicious Message
              </button>
              <a
                href="#demo-presets"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
              >
                Explore Demo Scenarios
                <ArrowDown className="h-4 w-4 text-teal-400" />
              </a>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Analysis supports human judgment by highlighting behavioral signals
              and does not guarantee certainty or replace independent
              verification.
            </p>
          </div>
        </section>

        {/* Main Interactive Intervention Workspace */}
        <section
          id="protection"
          aria-label="Intervention workspace"
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          {/* Left Column: Mode Switcher, Presets/Live Call Demo, State Machine, Transcript */}
          <div className="space-y-4 lg:col-span-7">
            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="Input mode"
              className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5 shadow-lg shadow-black/20"
            >
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'transcript'}
                onClick={() => setWorkspaceMode('transcript')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  workspaceMode === 'transcript'
                    ? 'bg-teal-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Transcript & Presets
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'live'}
                onClick={() => setWorkspaceMode('live')}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  workspaceMode === 'live'
                    ? 'bg-teal-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                Live Call Demo
              </button>
            </div>

            {workspaceMode === 'live' ? (
              <>
                <Suspense
                  fallback={
                    <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300">
                      <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                      Loading Live Call Demo...
                    </div>
                  }
                >
                  <LiveCallDemo
                    language={language}
                    isAnalyzing={isAnalyzing}
                    onAnalyzeConversation={handleLiveAnalyzeHandoff}
                  />
                </Suspense>
                <StageProgress currentStage={displayed.stage} />
              </>
            ) : (
              <>
                {/* Demo Presets */}
            <section
              id="demo-presets"
              aria-label="One-click demo presets"
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-teal-400">
                  One-Click Demo Presets
                </h2>
                <span className="text-[11px] text-slate-400">
                  Transcript-first • No mic needed
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {DEMO_PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id, 0)}
                      className={`rounded-xl border p-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-teal-400/60 bg-teal-950/60 text-white'
                          : 'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-700 hover:bg-slate-800/80'
                      }`}
                    >
                      <div
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isSelected ? 'text-teal-300' : 'text-slate-400'
                        }`}
                      >
                        {preset.badge}
                      </div>
                      <div className="mt-0.5 text-xs font-bold leading-snug">
                        {preset.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sub-selector for Preset 4 (Recovery Scenarios) */}
              {activePresetId === 'recovery-scenarios' && (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-slate-800 pt-2.5">
                  {[
                    { idx: 0, label: 'No Loss' },
                    { idx: 1, label: 'Credentials Shared' },
                    { idx: 2, label: 'Money Lost' },
                  ].map((item) => (
                    <button
                      key={item.idx}
                      type="button"
                      onClick={() => handleStepDemo(item.idx)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        presetStepIdx === item.idx
                          ? 'bg-teal-500 text-slate-950'
                          : 'border border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* 5-Stage Progress Indicator + Deterministic Stepper */}
            <StageProgress
              currentStage={displayed.stage}
              onSelectStage={activePreset ? handleSelectStage : undefined}
              stepperInfo={
                activePreset
                  ? {
                      presetLabel: activePreset.label,
                      stepIndex: presetStepIdx,
                      totalSteps: activePreset.steps.length,
                      onPrev: () => handleStepDemo(presetStepIdx - 1),
                      onNext: () => handleStepDemo(presetStepIdx + 1),
                      onReset: () => handleStepDemo(0),
                    }
                  : null
              }
            />

            {/* Transcript Input + Analyze Button */}
            <section
              aria-label="Call or message transcript input"
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="transcript-input"
                  className="block text-xs font-bold uppercase tracking-wider text-teal-400"
                >
                  Call / Message Transcript
                </label>
                {state.transcript.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleTranscriptChange('')}
                    className="text-xs font-semibold text-slate-400 transition-colors hover:text-slate-200"
                  >
                    Clear
                  </button>
                )}
              </div>
              <textarea
                ref={transcriptRef}
                id="transcript-input"
                rows={5}
                value={state.transcript}
                onChange={(e) => handleTranscriptChange(e.target.value)}
                placeholder="Paste what the caller or message is saying..."
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />

              {!state.transcript.trim() && (
                <p className="mt-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-400">
                  Paste or type a call/message transcript above, or pick a
                  one-click demo preset to begin.
                </p>
              )}

              {state.isAnalysisStale && (
                <p
                  role="status"
                  className="mt-2 rounded-xl border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs font-medium text-amber-200"
                >
                  Transcript edited — click <strong>Analyze Transcript</strong>{' '}
                  to update the risk assessment and intervention stage.
                </p>
              )}

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Lock className="h-3 w-3 shrink-0 text-teal-400" />
                  Never enter real OTPs, PINs, passwords, or banking
                  credentials.
                </p>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !state.transcript.trim()}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Analyze Transcript
                    </>
                  )}
                </button>
              </div>
            </section>
              </>
            )}
          </div>

          {/* Right Column: Risk Assessment, Calm Script, Evidence, Guardian Ping, Recovery */}
          <div className="space-y-4 lg:col-span-5">
            {isAnalyzing && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 rounded-2xl border border-teal-500/30 bg-slate-900 px-4 py-3 text-xs font-semibold text-teal-200 shadow-lg shadow-black/20"
              >
                <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                Analyzing transcript for behavioral signals and safe next steps...
              </div>
            )}

            {displayed.result && !state.isAnalysisStale && (
              <>
                <RiskSummaryCard
                  riskLevel={displayed.result.riskLevel}
                  scamPattern={displayed.result.scamPattern}
                  summary={displayed.result.summary}
                  source={displayed.result.source}
                  fallbackReason={displayed.result.fallbackReason}
                />

                <CalmVoiceCard script={displayed.result.calmVoiceScript} />

                <section
                  aria-label="Recommended victim actions"
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
                >
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-teal-400" />
                    <h3 className="text-sm font-bold text-slate-100">
                      Recommended Actions
                    </h3>
                  </div>
                  <ul className="mt-2.5 space-y-2">
                    {displayed.result.recommendedActions.map((action, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs leading-relaxed text-slate-200"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-500 text-[10px] font-bold text-slate-950">
                          {idx + 1}
                        </span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <EvidenceCards evidence={displayed.result.evidence} />

                <GuardianPingCard message={displayed.result.guardianMessage} />
              </>
            )}

            <RecoveryActionCard
              routeId={displayed.recoveryRoute}
              onChangeRoute={handleChangeRecoveryRoute}
            />
          </div>
        </section>
          </>
        )}

        {/* How It Works */}
        <section
          id="how-it-works"
          aria-label="How KavachPause works"
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-base font-bold text-white">
            How It Works — Break the Spell
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Scams escalate through predictable psychological stages. KavachPause
            identifies the stage and gives you a calm exit ramp before money or
            credentials leave your hands.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {STAGES.map((stage) => (
              <div
                key={stage.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="text-[11px] font-bold text-teal-400">
                  Stage {stage.stepNumber}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-slate-100">
                  {stage.shortLabel}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Resources */}
        <section
          id="safety-resources"
          aria-label="Indian cybercrime safety resources"
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="text-base font-bold text-white">
            Official Indian Safety Resources
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Always verify through official portals and never call back numbers
            provided by an unknown caller.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                title: 'Sanchar Saathi — Chakshu',
                url: 'https://sancharsaathi.gov.in/sfc/',
                desc: 'Report suspected fraud calls, SMS, or WhatsApp before any financial loss.',
              },
              {
                title: 'Helpline 1930',
                url: 'tel:1930',
                desc: '24x7 National Cyber Crime Helpline for reporting unauthorized financial debits.',
              },
              {
                title: 'cybercrime.gov.in',
                url: 'https://cybercrime.gov.in/',
                desc: 'Official MHA portal to submit formal cybercrime complaints and evidence.',
              },
            ].map((res) => (
              <a
                key={res.url}
                href={res.url}
                target={res.url.startsWith('http') ? '_blank' : undefined}
                rel={
                  res.url.startsWith('http') ? 'noopener noreferrer' : undefined
                }
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition-colors hover:border-teal-500/40 hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-100">
                    <span>{res.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-teal-400" />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                    {res.desc}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* About */}
        <footer
          id="about"
          aria-label="About KavachPause"
          className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-xs leading-relaxed text-slate-400"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-200">
              KavachPause — Break the Spell
            </span>
            <span className="text-[11px] text-teal-400">
              Privacy-first • No mic required • Deterministic fallback
            </span>
          </div>
          <p className="mt-2">
            KavachPause is built to interrupt coercive social-engineering calls
            and messages without collecting personal banking credentials or
            requiring microphone permissions. API analysis runs server-side with
            strict JSON schema validation and automatically falls back to
            deterministic behavioral rules if the AI service is unavailable.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
