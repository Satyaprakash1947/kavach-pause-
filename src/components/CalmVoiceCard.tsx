import { Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';

interface CalmVoiceCardProps {
  script: string;
}

export function CalmVoiceCard({ script }: CalmVoiceCardProps) {
  const [speaking, setSpeaking] = useState(false);
  const canSpeak =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const toggleSpeak = () => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section
      aria-label="Calm voice script"
      className="rounded-2xl border border-teal-500/30 bg-teal-950/30 p-4 shadow-lg shadow-black/20"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
            Calm Voice Script
          </p>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-teal-50">
            “{script}”
          </p>
        </div>

        {canSpeak && (
          <button
            type="button"
            onClick={toggleSpeak}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-teal-500/40 bg-slate-900 px-3 py-2 text-xs font-semibold text-teal-300 transition-colors hover:bg-slate-800"
            title={speaking ? 'Stop reading aloud' : 'Read calm script aloud'}
          >
            {speaking ? (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                Stop
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                Listen
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
