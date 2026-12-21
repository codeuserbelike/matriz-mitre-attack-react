import { FilterX } from 'lucide-react';
import { TACTIC_COLUMNS } from '../data/techniques';
import type {
  CoverageStats,
  CoverageStatus,
  MitreTechnique,
  StatusOverrides,
} from '../types/mitre';
import { getEffectiveStatus } from '../utils/mitreEngine';
import { TechniqueCard } from './TechniqueCard';

interface MatrixBoardProps {
  techniques: MitreTechnique[];
  overrides: StatusOverrides;
  stats: CoverageStats;
  simulationMode: boolean;
  onSelectTechnique: (technique: MitreTechnique) => void;
  onStatusChange: (techniqueId: string, nextStatus: CoverageStatus) => void;
  onClearFilters: () => void;
}

export function MatrixBoard({
  techniques,
  overrides,
  stats,
  simulationMode,
  onSelectTechnique,
  onStatusChange,
  onClearFilters,
}: MatrixBoardProps) {
  if (techniques.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <FilterX className="h-9 w-9 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          Ninguna técnica coincide con los filtros actuales
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
          Ajusta el término de búsqueda, el estado de cobertura o la severidad para volver a visualizar la matriz MITRE ATT&amp;CK.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500"
        >
          Limpiar todos los filtros
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Matriz interactiva de tácticas y técnicas MITRE ATT&CK">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {TACTIC_COLUMNS.map((col) => {
          const columnTechniques = techniques.filter((t) => t.tacticId === col.id);
          const tacticStat = stats.perTactic[col.id];
          const weightedPct = tacticStat ? tacticStat.weightedPercent : 0;

          return (
            <div
              key={col.id}
              className="flex flex-col rounded-xl border border-slate-200/90 bg-slate-100/70 p-3 dark:border-slate-800/90 dark:bg-slate-900/55"
            >
              {/* Encabezado de Táctica */}
              <div className="mb-3 rounded-lg border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-950/90">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    {col.mitreId}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {columnTechniques.length} téc.
                  </span>
                </div>
                <h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  {col.title}
                </h2>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {col.spanishSubtitle}
                </p>

                {/* Barra de madurez por táctica */}
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[10px]">
                    <span className="text-slate-500 dark:text-slate-400">Madurez</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                      {weightedPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        weightedPct >= 80
                          ? 'bg-emerald-500'
                          : weightedPct >= 50
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${weightedPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Tarjetas de Técnicas */}
              <div className="flex flex-1 flex-col gap-3">
                {columnTechniques.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300/80 p-4 text-center text-[11px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
                    Sin coincidencias en esta táctica
                  </div>
                ) : (
                  columnTechniques.map((tech) => {
                    const effectiveStatus = getEffectiveStatus(tech, overrides);
                    const isModified =
                      overrides[tech.id] !== undefined &&
                      overrides[tech.id] !== tech.defaultStatus;

                    return (
                      <TechniqueCard
                        key={tech.id}
                        technique={tech}
                        status={effectiveStatus}
                        isModified={isModified}
                        simulationMode={simulationMode}
                        onSelect={onSelectTechnique}
                        onStatusChange={onStatusChange}
                      />
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
