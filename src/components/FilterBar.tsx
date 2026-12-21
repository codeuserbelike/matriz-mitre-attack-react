import { RotateCcw, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import type { CoverageStats, SeverityFilter, StatusFilter } from '../types/mitre';

interface FilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  severityFilter: SeverityFilter;
  onSeverityFilterChange: (value: SeverityFilter) => void;
  simulationMode: boolean;
  onToggleSimulationMode: () => void;
  onResetSimulation: () => void;
  stats: CoverageStats;
  visibleCount: number;
}

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'cubierta', label: 'Cubierta' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'brecha', label: 'Brecha / Roadmap' },
];

const SEVERITY_OPTIONS: Array<{ value: SeverityFilter; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'CRÍTICA', label: 'CRÍTICA' },
  { value: 'ALTA', label: 'ALTA' },
  { value: 'MEDIA', label: 'MEDIA' },
];

export function FilterBar({
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  severityFilter,
  onSeverityFilterChange,
  simulationMode,
  onToggleSimulationMode,
  onResetSimulation,
  stats,
  visibleCount,
}: FilterBarProps) {
  const statusCount = (value: StatusFilter): number => {
    if (value === 'ALL') return stats.total;
    if (value === 'cubierta') return stats.covered;
    if (value === 'parcial') return stats.partial;
    return stats.gaps;
  };

  return (
    <section
      aria-label="Filtros y simulación de cobertura"
      className="space-y-3 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Buscador */}
        <div className="relative flex-1 lg:max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar técnica (T1110, Phishing, CloudTrail, repo...)"
            aria-label="Buscar técnica MITRE ATT&CK"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Modo Simulación de Cobertura */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={simulationMode}
            onClick={onToggleSimulationMode}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-violet-400/40 ${
              simulationMode
                ? 'border-violet-500 bg-violet-600 text-white shadow-sm hover:bg-violet-500'
                : 'border-violet-500/40 bg-violet-500/10 text-violet-700 hover:bg-violet-500/20 dark:text-violet-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modo Simulación de Cobertura</span>
            <span className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">
              {simulationMode ? 'ON' : 'OFF'}
            </span>
          </button>

          {stats.modifiedCount > 0 && (
            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-rose-500/50 dark:hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restablecer ({stats.modifiedCount})
            </button>
          )}
        </div>
      </div>

      {/* Pills de Estado y Severidad */}
      <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-3 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Estado:
          </span>
          {STATUS_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onStatusFilterChange(opt.value)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-cyan-500 bg-cyan-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-100 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-600 dark:bg-slate-900 dark:text-slate-400'
                  }`}
                >
                  {statusCount(opt.value)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Severidad:
          </span>
          {SEVERITY_OPTIONS.map((opt) => {
            const active = severityFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onSeverityFilterChange(opt.value)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-slate-100 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <span className="ml-1 font-mono text-xs text-slate-500 dark:text-slate-400">
            Mostrando {visibleCount}/{stats.total}
          </span>
        </div>
      </div>

      {simulationMode && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-800 dark:text-violet-200"
        >
          <span>
            <strong>Simulador de Roadmap activo:</strong> cambia el estado de cualquier técnica
            (<code className="font-mono">Cubierta</code> / <code className="font-mono">Parcial</code> /{' '}
            <code className="font-mono">Brecha</code>) desde su tarjeta para proyectar el cierre de
            brechas en la barra de cobertura en vivo.
          </span>
        </div>
      )}
    </section>
  );
}
