import { FileWarning } from 'lucide-react';
import type { EvidenceItem } from '../types/kavach';

interface EvidenceCardsProps {
  evidence: EvidenceItem[];
}

export function EvidenceCards({ evidence }: EvidenceCardsProps) {
  if (evidence.length === 0) return null;

  return (
    <section className="space-y-2.5" aria-label="Transcript evidence">
      <div className="flex items-center gap-2">
        <FileWarning className="h-4 w-4 text-teal-400" />
        <h3 className="text-sm font-bold text-slate-100">
          Evidence from Transcript
        </h3>
      </div>

      <div className="space-y-2.5">
        {evidence.map((item, idx) => (
          <article
            key={`${item.signal}-${idx}`}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 shadow-lg shadow-black/20"
          >
            <span className="inline-block rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] font-semibold text-teal-300">
              {item.signal}
            </span>
            <blockquote className="mt-2 border-l-2 border-teal-400 pl-3 text-xs font-medium italic text-slate-100">
              “{item.excerpt}”
            </blockquote>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {item.explanation}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
