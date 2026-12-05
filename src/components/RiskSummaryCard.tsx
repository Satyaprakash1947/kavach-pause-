import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import type { AnalysisSource, RiskLevel } from '../types/kavach';

interface RiskSummaryCardProps {
  riskLevel: RiskLevel;
  scamPattern: string;
  summary: string;
  source: AnalysisSource;
  fallbackReason?: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  { container: string; badge: string; label: string }
> = {
  LOW: {
    container: 'border-emerald-500/30 bg-emerald-950/30',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    label: 'LOW RISK',
  },
  MODERATE: {
    container: 'border-amber-500/30 bg-amber-950/30',
    badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
    label: 'MODERATE RISK',
  },
  HIGH: {
    container: 'border-orange-500/40 bg-orange-950/30',
    badge: 'bg-orange-500/20 text-orange-300 border border-orange-500/40',
    label: 'HIGH RISK',
  },
  CRITICAL: {
    container: 'border-rose-500/40 bg-rose-950/35',
    badge: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
    label: 'CRITICAL RISK',
  },
};

export function RiskSummaryCard({
  riskLevel,
  scamPattern,
  summary,
  source,
  fallbackReason,
}: RiskSummaryCardProps) {
  const style = RISK_STYLES[riskLevel];

  const Icon =
    riskLevel === 'LOW'
      ? CheckCircle2
      : riskLevel === 'MODERATE'
        ? Info
        : riskLevel === 'HIGH'
          ? AlertTriangle
          : ShieldAlert;

  return (
    <section
      aria-label="Risk level and scam pattern"
      className={`rounded-2xl border p-4 shadow-lg shadow-black/20 ${style.container}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${style.badge}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {style.label}
        </span>

        {source === 'fallback' && (
          <span className="rounded-full border border-amber-500/40 bg-amber-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
            Basic Safety Fallback
          </span>
        )}
        {source === 'gemini' && (
          <span className="rounded-full border border-teal-500/40 bg-teal-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
            Gemini AI Verified
          </span>
        )}
        {source === 'preset' && (
          <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
            Deterministic Demo
          </span>
        )}
      </div>

      <h3 className="mt-3 text-base font-bold text-slate-100">{scamPattern}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{summary}</p>

      {source === 'fallback' && fallbackReason && (
        <p className="mt-2.5 rounded-xl border border-amber-500/30 bg-slate-950/80 px-3 py-2 text-[11px] text-amber-200">
          <strong>Fallback notice:</strong> {fallbackReason}
        </p>
      )}
    </section>
  );
}
