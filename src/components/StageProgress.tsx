import { Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { STAGE_INDEX, STAGES } from '../data/recovery';
import type { StageId } from '../types/kavach';

interface StageProgressProps {
  currentStage: StageId;
  onSelectStage?: (stage: StageId) => void;
  stepperInfo?: {
    presetLabel: string;
    stepIndex: number;
    totalSteps: number;
    onPrev: () => void;
    onNext: () => void;
    onReset: () => void;
  } | null;
}

export function StageProgress({
  currentStage,
  onSelectStage,
  stepperInfo,
}: StageProgressProps) {
  const activeIdx = STAGE_INDEX[currentStage];
  const activeMeta = STAGES[activeIdx];

  return (
    <section
      aria-label="Five-stage scam intervention progress"
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
            Intervention State Machine
          </p>
          <h2 className="text-sm font-bold text-slate-100">{activeMeta.title}</h2>
        </div>
        <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-200">
          Stage {activeMeta.stepNumber} / 5
        </span>
      </div>

      {/* 5-stage horizontal visual progress bar */}
      <div className="grid grid-cols-5 gap-1.5" role="tablist" aria-label="Scam stages">
        {STAGES.map((stage, idx) => {
          const isCurrent = idx === activeIdx;
          const isCompleted = idx < activeIdx;
          const isDangerStage = stage.id === '3_ISOLATION' || stage.id === '4_FINANCIAL';
          const isRecovery = stage.id === '5_RECOVERY';

          let barColor =
            'border border-slate-800 bg-slate-950/80 text-slate-500';
          if (isCurrent) {
            barColor = isRecovery
              ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-400/40'
              : isDangerStage
                ? 'bg-rose-500 text-white ring-2 ring-rose-400/40'
                : 'bg-teal-400 text-slate-950 ring-2 ring-teal-400/30';
          } else if (isCompleted) {
            barColor = 'border border-teal-500/30 bg-teal-950/70 text-teal-300';
          }

          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              disabled={!onSelectStage}
              onClick={() => onSelectStage?.(stage.id)}
              className="group flex flex-col items-center text-center focus:outline-none disabled:cursor-default"
              title={stage.title}
            >
              <div
                className={`flex h-8 w-full items-center justify-center rounded-lg text-xs font-bold transition-colors ${barColor}`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : stage.stepNumber}
              </div>
              <span
                className={`mt-1.5 text-[11px] font-medium leading-tight ${
                  isCurrent ? 'font-bold text-slate-100' : 'text-slate-400'
                }`}
              >
                {stage.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs text-slate-300">
        {activeMeta.description}
      </p>

      {/* Deterministic Demo Stepper */}
      {stepperInfo && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
          <div className="text-xs text-slate-400">
            <span className="font-semibold text-slate-200">
              Demo Stepper ({stepperInfo.presetLabel}):
            </span>{' '}
            Step {stepperInfo.stepIndex + 1} of {stepperInfo.totalSteps}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={stepperInfo.onPrev}
              disabled={stepperInfo.stepIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={stepperInfo.onNext}
              disabled={stepperInfo.stepIndex >= stepperInfo.totalSteps - 1}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={stepperInfo.onReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800"
              title="Restart preset from step 1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
