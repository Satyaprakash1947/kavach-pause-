import { Check, Copy, Share2, Users } from 'lucide-react';
import { useState } from 'react';

interface GuardianPingCardProps {
  message: string;
}

export function GuardianPingCard({ message }: GuardianPingCardProps) {
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setStatusNote(
        'Message copied to clipboard. Paste and send it to a trusted family member or friend—KavachPause does not send messages automatically.',
      );
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusNote(
        'Could not access clipboard automatically. Please select and copy the message text manually.',
      );
    }
  };

  const handleNativeShare = async () => {
    if (!supportsNativeShare) return;
    try {
      await navigator.share({
        title: 'KavachPause Guardian Ping',
        text: message,
      });
      setStatusNote(
        'Share sheet opened. Please confirm sending inside your chosen messaging app.',
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setStatusNote('Share cancelled — no message was sent.');
      } else {
        setStatusNote(
          'Native share could not complete. Use Copy Emergency Message to send manually.',
        );
      }
    }
  };

  return (
    <section
      aria-label="Guardian Ping"
      className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
    >
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-cyan-400" />
        <h3 className="text-sm font-bold text-slate-100">Guardian Ping</h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">
        Break isolation by alerting a trusted family member or friend. You choose the recipient and send this message manually—KavachPause never sends messages automatically.
      </p>

      <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-200">
        {message}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Emergency Message
            </>
          )}
        </button>

        {supportsNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
        )}
      </div>

      {statusNote && (
        <p className="mt-2.5 text-[11px] font-medium text-cyan-300">
          {statusNote}
        </p>
      )}
    </section>
  );
}
