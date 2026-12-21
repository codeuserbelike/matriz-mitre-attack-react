import { AlertTriangle, CheckCircle2, Clock, FolderGit2, Radio } from 'lucide-react';
import type { CoverageStatus, MitreTechnique, Severity } from '../types/mitre';

interface TechniqueCardProps {
  technique: MitreTechnique;
  status: CoverageStatus;
  isModified: boolean;
  simulationMode: boolean;
  onSelect: (technique: MitreTechnique) => void;
  onStatusChange: (techniqueId: string, nextStatus: CoverageStatus) => void;
}

const SEVERITY_STYLES: Record<Severity, string> = {
  CRÍTICA:
    'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  ALTA:
    'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  MEDIA:
    'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
};

const STATUS_META: Record<
  CoverageStatus,
  {
    label: string;
    borderAccent: string;
    badgeClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  cubierta: {
    label: 'Cubierta',
    borderAccent: 'border-l-emerald-500',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    icon: CheckCircle2,
  },
  parcial: {
    label: 'Parcial',
    borderAccent: 'border-l-amber-400',
    badgeClass:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    icon: Clock,
  },
  brecha: {
    label: 'Brecha',
    borderAccent: 'border-l-rose-500',
    badgeClass:
      'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    icon: AlertTriangle,
  },
};

const SIMULATION_CHOICES: Array<{ value: CoverageStatus; label: string; activeClass: string }> = [
  { value: 'cubierta', label: 'Cubierta', activeClass: 'bg-emerald-600 text-white border-emerald-500' },
  { value: 'parcial', label: 'Parcial', activeClass: 'bg-amber-500 text-slate-950 border-amber-400' },
  { value: 'brecha', label: 'Brecha', activeClass: 'bg-rose-600 text-white border-rose-500' },
];

export function TechniqueCard({
  technique,
  status,
  isModified,
  simulationMode,
  onSelect,
  onStatusChange,
}: TechniqueCardProps) {
  const statusInfo = STATUS_META[status];
  const StatusIcon = statusInfo.icon;

  return (
    <article
      className={`group relative flex flex-col rounded-xl border border-l-4 border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-cyan-400/50 ${statusInfo.borderAccent}`}
    >
      <button
        type="button"
        onClick={() => onSelect(technique)}
        className="flex flex-1 flex-col p-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-cyan-500/50"
      >
        {/* Top Row: ID + Severity */}
        <div className="flex w-full items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tracking-tight text-cyan-700 dark:text-cyan-300">
            {technique.id}
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${SEVERITY_STYLES[technique.severity]}`}
          >
            {technique.severity}
          </span>
        </div>

        {/* Name */}
        <h3 className="mt-1.5 text-sm font-semibold leading-snug text-slate-900 group-hover:text-cyan-700 dark:text-slate-100 dark:group-hover:text-cyan-300">
          {technique.name}
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {technique.spanishName}
        </p>

        {/* Telemetry Sources */}
        <div className="mt-2.5 flex flex-wrap gap-1">
          {technique.telemetrySources.slice(0, 2).map((source) => (
            <span
              key={source}
              className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              <Radio className="h-2.5 w-2.5 text-cyan-500" aria-hidden="true" />
              {source}
            </span>
          ))}
        </div>

        {/* Footer: Repo + Status */}
        <div className="mt-3 flex w-full items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
          <span className="inline-flex min-w-0 items-center gap-1 truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
            <FolderGit2 className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate">{technique.repo.name}</span>
          </span>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusInfo.badgeClass}`}
          >
            <StatusIcon className="h-2.5 w-2.5" aria-hidden="true" />
            {statusInfo.label}
            {isModified && <span title="Estado simulado">*</span>}
          </span>
        </div>
      </button>

      {/* Quick Simulation Controls */}
      {simulationMode && (
        <div
          className="flex items-center justify-between gap-1 border-t border-violet-500/20 bg-violet-500/5 px-2.5 py-2"
          aria-label={`Simular cobertura para ${technique.id}`}
        >
          {SIMULATION_CHOICES.map((choice) => {
            const active = status === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange(technique.id, choice.value);
                }}
                aria-pressed={active}
                className={`flex-1 rounded border px-1.5 py-1 text-[10px] font-semibold transition ${
                  active
                    ? choice.activeClass
                    : 'border-slate-200 bg-white text-slate-600 hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      )}
    </article>
  );
}
