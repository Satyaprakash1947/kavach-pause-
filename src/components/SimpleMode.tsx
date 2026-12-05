import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  IndianRupee,
  PhoneCall,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  LANGUAGES,
  TRANSLATIONS,
  type LanguageCode,
  type SimpleScenarioKey,
} from '../data/i18n';

interface SimpleModeProps {
  language: LanguageCode;
  largeText: boolean;
  onToggleLargeText: () => void;
}

export function SimpleMode({
  language,
  largeText,
  onToggleLargeText,
}: SimpleModeProps) {
  const [selected, setSelected] = useState<SimpleScenarioKey | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = TRANSLATIONS[language];
  const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const canSpeak =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (canSpeak) {
        window.speechSynthesis.cancel();
      }
    };
  }, [canSpeak]);

  const speakText = (text: string) => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langMeta.bcp47;
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const handleSelectScenario = (key: SimpleScenarioKey) => {
    stopSpeech();
    setCopied(false);
    setSelected(key);
  };

  const handleCopyFamily = async () => {
    try {
      await navigator.clipboard.writeText(t.familyAlertMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const scenario = selected ? t.scenarios[selected] : null;

  return (
    <section
      aria-label="Simple Mode"
      className="mx-auto max-w-2xl space-y-4 rounded-3xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl shadow-black/30 sm:p-6"
    >
      {/* Top Controls: Heading + Large Text Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            className={`font-bold tracking-tight text-white ${
              largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {scenario ? scenario.heading : t.simpleHeading}
          </h1>
          {!scenario && (
            <p
              className={`mt-1 text-slate-300 ${
                largeText ? 'text-base' : 'text-sm'
              }`}
            >
              {t.simpleSubheading}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleLargeText}
          aria-pressed={largeText}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            largeText
              ? 'border-teal-400 bg-teal-500 text-slate-950'
              : 'border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Type className="h-4 w-4" />
          {largeText ? t.largeTextOn : t.largeTextOff}
        </button>
      </div>

      {/* Screen 1: Three Giant Primary Actions */}
      {!scenario && (
        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => handleSelectScenario('suspiciousCall')}
            className="flex min-h-[84px] w-full items-center gap-4 rounded-2xl border border-amber-500/40 bg-amber-950/35 p-4 text-left transition-colors hover:bg-amber-950/55 focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
              <PhoneOff className="h-6 w-6" />
            </div>
            <div>
              <div
                className={`font-bold text-white ${
                  largeText ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                }`}
              >
                {t.scenarios.suspiciousCall.buttonTitle}
              </div>
              <div
                className={`mt-0.5 text-slate-300 ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {t.scenarios.suspiciousCall.buttonSubtitle}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectScenario('askingForMoney')}
            className="flex min-h-[84px] w-full items-center gap-4 rounded-2xl border border-orange-500/40 bg-orange-950/35 p-4 text-left transition-colors hover:bg-orange-950/55 focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-slate-950">
              <IndianRupee className="h-6 w-6" />
            </div>
            <div>
              <div
                className={`font-bold text-white ${
                  largeText ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                }`}
              >
                {t.scenarios.askingForMoney.buttonTitle}
              </div>
              <div
                className={`mt-0.5 text-slate-300 ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {t.scenarios.askingForMoney.buttonSubtitle}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectScenario('scammed')}
            className="flex min-h-[84px] w-full items-center gap-4 rounded-2xl border border-rose-500/40 bg-rose-950/35 p-4 text-left transition-colors hover:bg-rose-950/55 focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500 text-white">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <div
                className={`font-bold text-white ${
                  largeText ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                }`}
              >
                {t.scenarios.scammed.buttonTitle}
              </div>
              <div
                className={`mt-0.5 text-slate-300 ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {t.scenarios.scammed.buttonSubtitle}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Screen 2: Step-by-Step Spoken & Visual Instructions */}
      {scenario && (
        <div className="space-y-4" aria-live="polite">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setSelected(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.backBtn}
          </button>

          {/* Calm Spoken Guidance Card */}
          <div className="rounded-2xl border border-teal-500/40 bg-teal-950/35 p-4">
            <p
              className={`font-medium leading-relaxed text-teal-50 ${
                largeText ? 'text-lg' : 'text-base'
              }`}
            >
              “{scenario.spokenScript}”
            </p>

            {canSpeak ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakText(scenario.spokenScript)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-teal-400"
                >
                  {speaking ? (
                    <>
                      <RotateCcw className="h-4 w-4" />
                      {t.replayBtn}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" />
                      {t.listenBtn}
                    </>
                  )}
                </button>
                {speaking && (
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <VolumeX className="h-4 w-4" />
                    {t.stopBtn}
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-2 text-xs text-teal-200">{t.ttsUnavailableNote}</p>
            )}
          </div>

          {/* Step-by-Step Visual Instructions */}
          <ol className="space-y-2.5">
            {scenario.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500 text-xs font-bold text-slate-950">
                  {idx + 1}
                </span>
                <span
                  className={`leading-relaxed text-slate-100 ${
                    largeText ? 'text-base' : 'text-sm'
                  }`}
                >
                  {step}
                </span>
              </li>
            ))}
          </ol>

          {/* Direct Emergency & Family Actions (44px+ touch targets) */}
          <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleCopyFamily}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {t.copyFamilyBtn}
            </button>

            <a
              href="tel:1930"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-sm font-bold text-rose-100 hover:bg-rose-900/60"
            >
              <PhoneCall className="h-4 w-4" />
              {t.call1930Btn}
            </a>

            <a
              href="https://sancharsaathi.gov.in/sfc/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800"
            >
              {t.chakshuBtn}
              <ExternalLink className="h-4 w-4 text-teal-400" />
            </a>

            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-800"
            >
              {t.cyberPortalBtn}
              <ExternalLink className="h-4 w-4 text-teal-400" />
            </a>
          </div>

          {copied && (
            <p className="text-xs font-medium text-cyan-300">{t.copiedNote}</p>
          )}
        </div>
      )}
    </section>
  );
}
