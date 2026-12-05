import { ExternalLink, ShieldAlert } from 'lucide-react';
import { RECOVERY_ROUTES } from '../data/recovery';
import type { RecoveryRouteId } from '../types/kavach';

interface RecoveryActionCardProps {
  routeId: RecoveryRouteId;
  onChangeRoute: (routeId: RecoveryRouteId) => void;
}

const ROUTE_OPTIONS: { id: RecoveryRouteId; shortLabel: string }[] = [
  { id: 'CHAKSHU_PRE_LOSS', shortLabel: 'No Loss (Chakshu)' },
  { id: 'BANK_FIRST', shortLabel: 'Credentials Shared' },
  { id: 'BANK_AND_1930', shortLabel: 'Money Lost (1930)' },
];

export function RecoveryActionCard({
  routeId,
  onChangeRoute,
}: RecoveryActionCardProps) {
  const route = RECOVERY_ROUTES[routeId];

  const borderTone =
    routeId === 'BANK_AND_1930'
      ? 'border-rose-500/40 bg-rose-950/20'
      : routeId === 'BANK_FIRST'
        ? 'border-amber-500/40 bg-amber-950/20'
        : 'border-emerald-500/30 bg-emerald-950/20';

  return (
    <section
      aria-label="Recovery action routing"
      className={`rounded-2xl border p-4 shadow-lg shadow-black/20 ${borderTone}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-teal-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Recovery Action Routing
          </h3>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
          {route.id}
        </span>
      </div>

      {/* Interactive route switcher so user can adjust based on actual situation */}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {ROUTE_OPTIONS.map((opt) => {
          const active = opt.id === routeId;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeRoute(opt.id)}
              className={`rounded-xl px-2 py-2 text-[11px] font-semibold leading-tight transition-colors ${
                active
                  ? 'bg-teal-500 text-slate-950 shadow-xs'
                  : 'border border-slate-800 bg-slate-950/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {opt.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h4 className="text-sm font-bold text-slate-100">{route.title}</h4>
          <span className="text-[11px] font-semibold text-teal-400">
            {route.badge}
          </span>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">{route.whenToUse}</p>

        <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-200">
          {route.steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>

        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Official Indian Channels
          </p>
          {route.officialLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target={link.url.startsWith('http') ? '_blank' : undefined}
              rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-teal-500/40 hover:bg-slate-800"
            >
              <div>
                <div>{link.label}</div>
                <div className="text-[11px] font-normal text-slate-400">
                  {link.note}
                </div>
              </div>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-400" />
            </a>
          ))}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
          {route.disclaimer}
        </p>
      </div>
    </section>
  );
}
