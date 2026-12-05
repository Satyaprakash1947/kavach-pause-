export type MicPermissionStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unsupported'
  | 'error';

export interface LiveCallCapabilities {
  hasMediaDevices: boolean;
  hasSpeechRecognition: boolean;
}

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionCtor(
  win: Record<string, unknown> | undefined = typeof window !== 'undefined'
    ? (window as unknown as Record<string, unknown>)
    : undefined,
): SpeechRecognitionCtor | null {
  if (!win) return null;
  const ctor = (win.SpeechRecognition ?? win.webkitSpeechRecognition) as
    | SpeechRecognitionCtor
    | undefined;
  return typeof ctor === 'function' ? ctor : null;
}

export function detectLiveCallCapabilities(
  win: Record<string, unknown> | undefined = typeof window !== 'undefined'
    ? (window as unknown as Record<string, unknown>)
    : undefined,
  nav: { mediaDevices?: { getUserMedia?: unknown } } | undefined = typeof navigator !==
  'undefined'
    ? navigator
    : undefined,
): LiveCallCapabilities {
  const hasMediaDevices = Boolean(
    nav?.mediaDevices && typeof nav.mediaDevices.getUserMedia === 'function',
  );
  const hasSpeechRecognition = getSpeechRecognitionCtor(win) !== null;
  return { hasMediaDevices, hasSpeechRecognition };
}

export function appendFinalTranscript(
  existing: string,
  finalChunk: string,
): string {
  const cleanChunk = finalChunk.trim();
  if (!cleanChunk) return existing;
  const cleanExisting = existing.trimEnd();
  if (!cleanExisting) return cleanChunk;
  return `${cleanExisting} ${cleanChunk}`;
}

export function composeLiveDisplayTranscript(
  committed: string,
  interim: string,
): string {
  const cleanInterim = interim.trim();
  if (!cleanInterim) return committed;
  const cleanCommitted = committed.trimEnd();
  if (!cleanCommitted) return cleanInterim;
  return `${cleanCommitted} ${cleanInterim}`;
}

export interface SyntheticCallScenario {
  id: 'scam' | 'legit';
  label: string;
  lines: string[];
}

export const SYNTHETIC_LIVE_SCENARIOS: SyntheticCallScenario[] = [
  {
    id: 'scam',
    label: 'Simulate Scam Call (CBI Pressure)',
    lines: [
      'Hello, this is Inspector Sharma calling from the Mumbai CBI Cyber Desk.',
      'An arrest warrant has been issued against your Aadhaar—if you hang up, local police will arrive within 30 minutes.',
      'Do not tell your family or speak to anyone about this confidential case and stay on video.',
      'Transfer ₹2,50,000 immediately to this government escrow account or share your OTP for verification.',
    ],
  },
  {
    id: 'legit',
    label: 'Simulate Legitimate Bank Alert',
    lines: [
      'Hello, this is an automated security alert from HDFC Bank Fraud Monitoring.',
      'A card transaction of ₹18,400 was temporarily placed on hold for your protection.',
      'Do not share your OTP, PIN, or CVV with anyone. Please check your official banking app to confirm.',
    ],
  },
];

export interface LiveSessionDeps {
  getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>;
  SpeechRecognitionCtor?: SpeechRecognitionCtor | null;
}

export interface LiveSessionOutcome {
  ok: boolean;
  permissionStatus: MicPermissionStatus;
  errorMessage?: string;
}

/**
 * Validates microphone permission and speech recognition availability before starting a live session.
 * Never claims listening succeeded if getUserMedia or SpeechRecognition fails/is unsupported.
 */
export async function startMicCaptureCheck(
  deps: LiveSessionDeps,
): Promise<{
  outcome: LiveSessionOutcome;
  stream: MediaStream | null;
}> {
  if (!deps.getUserMedia) {
    return {
      outcome: {
        ok: false,
        permissionStatus: 'unsupported',
        errorMessage:
          'Microphone capture (navigator.mediaDevices.getUserMedia) is not supported in this browser.',
      },
      stream: null,
    };
  }

  let stream: MediaStream | null = null;
  try {
    stream = await deps.getUserMedia({ audio: true });
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    const isDenied =
      name === 'NotAllowedError' || name === 'PermissionDeniedError';
    return {
      outcome: {
        ok: false,
        permissionStatus: isDenied ? 'denied' : 'error',
        errorMessage: isDenied
          ? 'Microphone permission was denied. Allow microphone access in your browser settings or use the synthetic call simulation.'
          : 'Could not access the microphone. Check your audio device or use the synthetic call simulation.',
      },
      stream: null,
    };
  }

  if (!deps.SpeechRecognitionCtor) {
    stream.getTracks().forEach((t) => t.stop());
    return {
      outcome: {
        ok: false,
        permissionStatus: 'unsupported',
        errorMessage:
          'Browser speech recognition is not supported here (try Chrome/Edge, or type/use the synthetic call simulation).',
      },
      stream: null,
    };
  }

  return {
    outcome: {
      ok: true,
      permissionStatus: 'granted',
    },
    stream,
  };
}
