import {
  AlertCircle,
  Loader2,
  Mic,
  MicOff,
  Play,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LANGUAGES,
  TRANSLATIONS,
  type LanguageCode,
} from '../data/i18n';
import {
  appendFinalTranscript,
  composeLiveDisplayTranscript,
  detectLiveCallCapabilities,
  getSpeechRecognitionCtor,
  startMicCaptureCheck,
  SYNTHETIC_LIVE_SCENARIOS,
  type MicPermissionStatus,
  type SpeechRecognitionLike,
  type SyntheticCallScenario,
} from '../lib/liveCall';
import { runSafetyFallback } from '../lib/safetyFallback';

interface LiveCallDemoProps {
  language?: LanguageCode;
  isAnalyzing: boolean;
  onAnalyzeConversation: (transcript: string) => void;
}

const PERMISSION_LABELS: Record<
  MicPermissionStatus,
  { text: string; style: string }
> = {
  idle: {
    text: 'Mic: Not requested',
    style: 'border-slate-700 bg-slate-950 text-slate-300',
  },
  requesting: {
    text: 'Mic: Requesting permission...',
    style: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  },
  granted: {
    text: 'Mic: Permission granted',
    style: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  },
  denied: {
    text: 'Mic: Permission denied',
    style: 'border-rose-500/40 bg-rose-950/50 text-rose-300',
  },
  unsupported: {
    text: 'Speech API unsupported',
    style: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  },
  error: {
    text: 'Mic: Device error',
    style: 'border-rose-500/40 bg-rose-950/50 text-rose-300',
  },
};

export function LiveCallDemo({
  language = 'en',
  isAnalyzing,
  onAnalyzeConversation,
}: LiveCallDemoProps) {
  const [permissionStatus, setPermissionStatus] =
    useState<MicPermissionStatus>('idle');
  const [isListening, setIsListening] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [committedTranscript, setCommittedTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const simTimerRef = useRef<number | null>(null);
  const manualStopRef = useRef(false);

  const capabilities = detectLiveCallCapabilities();
  const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const langCopy = TRANSLATIONS[language];
  const displayTranscript = composeLiveDisplayTranscript(
    committedTranscript,
    interimTranscript,
  );

  const preliminaryCheck = useMemo(() => {
    const trimmed = displayTranscript.trim();
    if (trimmed.length < 25) return null;
    return runSafetyFallback(trimmed, 'Preliminary live segment check.');
  }, [displayTranscript]);

  const stopAudioMeter = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
  };

  const stopSimulation = () => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setIsSimulating(false);
  };

  const stopAllCapture = () => {
    manualStopRef.current = true;
    stopSimulation();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    stopAudioMeter();
    setInterimTranscript('');
    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      stopAllCapture();
    };
  }, []);

  const startAudioMeter = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = ctx;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          sum += data[i];
        }
        const avg = data.length > 0 ? sum / data.length : 0;
        setAudioLevel(Math.min(100, Math.round((avg / 90) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Non-fatal if AudioContext is restricted
    }
  };

  const handleStartListening = async () => {
    if (isListening) return;
    stopSimulation();
    setErrorMessage(null);
    setPermissionStatus('requesting');
    manualStopRef.current = false;

    const getUserMediaFn = navigator?.mediaDevices?.getUserMedia
      ? navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
      : undefined;

    const { outcome, stream } = await startMicCaptureCheck({
      getUserMedia: getUserMediaFn,
      SpeechRecognitionCtor: getSpeechRecognitionCtor(),
    });

    setPermissionStatus(outcome.permissionStatus);
    if (!outcome.ok || !stream) {
      setErrorMessage(
        outcome.errorMessage ?? 'Unable to start microphone listening.',
      );
      setIsListening(false);
      return;
    }

    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      stream.getTracks().forEach((t) => t.stop());
      setPermissionStatus('unsupported');
      setIsListening(false);
      return;
    }

    streamRef.current = stream;
    startAudioMeter(stream);

    const recognition = new SpeechCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = langMeta.bcp47;

    recognition.onresult = (event) => {
      let interim = '';
      let finalAdded = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalAdded = appendFinalTranscript(finalAdded, text);
        } else {
          interim = appendFinalTranscript(interim, text);
        }
      }
      if (finalAdded) {
        setCommittedTranscript((prev) =>
          appendFinalTranscript(prev, finalAdded),
        );
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setPermissionStatus('denied');
        setErrorMessage(
          'Microphone or speech recognition permission was denied.',
        );
        stopAllCapture();
      } else if (event.error !== 'aborted') {
        setErrorMessage(`Speech recognition error (${event.error}).`);
      }
    };

    recognition.onend = () => {
      if (!manualStopRef.current && streamRef.current) {
        try {
          recognition.start();
        } catch {
          stopAllCapture();
        }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      stopAllCapture();
      setPermissionStatus('error');
      setErrorMessage('Could not start browser speech recognition.');
    }
  };

  const handleRunSyntheticSimulation = (scenario: SyntheticCallScenario) => {
    stopAllCapture();
    setErrorMessage(null);
    setCommittedTranscript('');
    setInterimTranscript('');
    setIsSimulating(true);

    let idx = 0;
    const pushLine = () => {
      if (idx >= scenario.lines.length) {
        stopSimulation();
        setAudioLevel(0);
        return;
      }
      const line = scenario.lines[idx];
      setCommittedTranscript((prev) => appendFinalTranscript(prev, line));
      setAudioLevel(45 + ((idx * 17) % 40));
      idx += 1;
    };

    pushLine();
    simTimerRef.current = window.setInterval(pushLine, 950);
  };

  const handleClearTranscript = () => {
    stopSimulation();
    setCommittedTranscript('');
    setInterimTranscript('');
    setErrorMessage(null);
  };

  const handleAnalyze = () => {
    const finalText = displayTranscript.trim();
    if (!finalText) return;
    stopAllCapture();
    setCommittedTranscript(finalText);
    onAnalyzeConversation(finalText);
  };

  const permBadge = PERMISSION_LABELS[permissionStatus];

  return (
    <section
      aria-label="Live Call Demo — Live microphone simulation"
      className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
    >
      {/* Privacy & Simulation Disclosure */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-500/30 bg-teal-950/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
            Live microphone simulation
          </span>
          <h2 className="mt-1.5 text-sm font-bold text-slate-100">
            Live Call Demo
          </h2>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${permBadge.style}`}
        >
          {permBadge.text}
        </span>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-[11px] leading-relaxed text-slate-300">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
        <span>
          Microphone audio is captured locally only after your explicit
          permission and is never stored or uploaded. This is a{' '}
          <strong className="text-slate-100">live microphone simulation</strong>{' '}
          — it does not intercept real cellular or WhatsApp calls and never
          contacts anyone automatically.
        </span>
      </p>

      {!capabilities.hasSpeechRecognition ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Live browser speech recognition is unsupported in this browser. You
            can still type/paste into the transcript below or run a synthetic
            call simulation.
          </span>
        </div>
      ) : (
        language !== 'en' &&
        language !== 'hi' && (
          <p className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-[11px] text-slate-300">
            {langCopy.speechLangNote}
          </p>
        )
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Microphone Controls + Listening / Audio Activity Indicator */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleStartListening}
          disabled={isListening || permissionStatus === 'requesting'}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Mic className="h-3.5 w-3.5" />
          Start Listening
        </button>

        <button
          type="button"
          onClick={stopAllCapture}
          disabled={!isListening && !isSimulating}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-900/60 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Square className="h-3.5 w-3.5" />
          Stop Listening
        </button>

        {/* Audio Activity Indicator */}
        <div className="ml-auto flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5">
          {isListening || isSimulating ? (
            <Mic className="h-3.5 w-3.5 text-teal-400" />
          ) : (
            <MicOff className="h-3.5 w-3.5 text-slate-500" />
          )}
          <span className="text-[11px] font-medium text-slate-300">
            {isListening
              ? 'Listening'
              : isSimulating
                ? 'Simulating call'
                : 'Idle'}
          </span>
          <div
            aria-label="Audio activity level"
            className="h-2 w-16 overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full bg-teal-400 transition-all duration-150"
              style={{
                width: `${isListening || isSimulating ? Math.max(12, audioLevel) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Synthetic Call Simulations */}
      <div className="space-y-1.5 border-t border-slate-800 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Synthetic Call Simulations (No Mic Needed)
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SYNTHETIC_LIVE_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              onClick={() => handleRunSyntheticSimulation(scenario)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-teal-500/40 hover:bg-slate-800"
            >
              <Play className="h-3 w-3 text-teal-400" />
              {scenario.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Editable Transcript Window */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="live-transcript-input"
            className="text-xs font-bold uppercase tracking-wider text-teal-400"
          >
            Live Transcript Window
          </label>
          <button
            type="button"
            onClick={handleClearTranscript}
            disabled={!displayTranscript}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition-colors hover:text-slate-200 disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            Clear Transcript
          </button>
        </div>

        <textarea
          id="live-transcript-input"
          rows={5}
          value={displayTranscript}
          onChange={(e) => {
            setInterimTranscript('');
            setCommittedTranscript(e.target.value);
          }}
          placeholder="Recognized speech or simulated call lines will appear here. You can also edit the text directly..."
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
        />
      </div>

      {/* Preliminary Incremental Check */}
      {preliminaryCheck && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-3 py-2 text-xs ${
            preliminaryCheck.riskLevel === 'CRITICAL' ||
            preliminaryCheck.riskLevel === 'HIGH'
              ? 'border-rose-500/40 bg-rose-950/35 text-rose-200'
              : 'border-slate-700 bg-slate-950/80 text-slate-200'
          }`}
        >
          <span className="font-bold">
            Preliminary Live Signal ({preliminaryCheck.riskLevel}):
          </span>{' '}
          {preliminaryCheck.scamPattern}. Click{' '}
          <strong>Analyze Conversation</strong> for full intervention &amp;
          recovery guidance.
        </div>
      )}

      {/* Analyze Conversation Handoff */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-slate-400">
          Sends the accumulated transcript to KavachPause’s existing Gemini +
          safety fallback engine.
        </p>
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={isAnalyzing || !displayTranscript.trim()}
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
              Analyze Conversation
            </>
          )}
        </button>
      </div>
    </section>
  );
}
