import { Activity, FolderGit2, Layers, ShieldCheck } from 'lucide-react';
import type { CoverageStats } from '../types/mitre';
import { TACTIC_COLUMNS } from '../data/techniques';

interface KpiStripProps {
  stats: CoverageStats;
  baselineStats: CoverageStats;
}

export function KpiStrip({ stats, baselineStats }: KpiStripProps) {
  const weightedDelta = stats.weightedCoveragePercent - baselineStats.weightedCoveragePercent;
  const activeDelta = stats.activeDetectionPercent - baselineStats.activeDetectionPercent;

  const coveredWidth = stats.total > 0 ? (stats.covered / stats.total) * 100 : 0;
  const partialWidth = stats.total > 0 ? (stats.partial / stats.total) * 100 : 0;
  const gapWidth = stats.total > 0 ? (stats.gaps / stats.total) * 100 : 0;

  return (
    <section
      aria-label="Indicadores clave de cobertura MITRE ATT&CK"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* KPI 1: Total Técnicas */}
      <div className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Técnicas Mapeadas
          </span>
          <Layers className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
            {stats.total}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            escenarios bancarios
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {stats.covered} cubiertas
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {stats.partial} parciales
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-rose-700 dark:text-rose-300">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            {stats.gaps} brechas
          </span>
        </div>
      </div>

      {/* KPI 2: Detección Activa & Barra de Cobertura */}
      <div className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Detección Activa
          </span>
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="active-coverage-percent"
            className="font-mono text-3xl font-bold text-slate-900 dark:text-white"
          >
            {stats.activeDetectionPercent}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ({stats.activeDetectionCount}/{stats.total} técnicas)
          </span>
          {activeDelta !== 0 && (
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                activeDelta > 0
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              }`}
            >
              {activeDelta > 0 ? `+${activeDelta}%` : `${activeDelta}%`}
            </span>
          )}
        </div>
        <div className="mt-2.5">
          <div
            className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            role="img"
            aria-label={`Distribución: ${stats.covered} cubiertas, ${stats.partial} parciales, ${stats.gaps} brechas`}
          >
            <div
              className="bg-emerald-500 transition-all duration-300"
              style={{ width: `${coveredWidth}%` }}
            />
            <div
              className="bg-amber-400 transition-all duration-300"
              style={{ width: `${partialWidth}%` }}
            />
            <div
              className="bg-rose-500 transition-all duration-300"
              style={{ width: `${gapWidth}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Madurez ponderada:{' '}
              <strong
                data-testid="weighted-coverage-percent"
                className="font-mono text-slate-800 dark:text-slate-200"
              >
                {stats.weightedCoveragePercent}%
              </strong>
            </span>
            {weightedDelta !== 0 && (
              <span
                className={`font-mono font-semibold ${
                  weightedDelta > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {weightedDelta > 0 ? `+${weightedDelta}% sim` : `${weightedDelta}% sim`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* KPI 3: Cobertura de Tácticas MITRE */}
      <div className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Cobertura de Tácticas
          </span>
          <Activity className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
            {stats.tacticsCovered}/{stats.totalTactics}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            tácticas con telemetría ({stats.tacticsCoveragePercent}%)
          </span>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-1">
          {TACTIC_COLUMNS.map((col) => {
            const tacticStat = stats.perTactic[col.id];
            const pct = tacticStat ? tacticStat.weightedPercent : 0;
            const barColor =
              pct >= 80
                ? 'bg-emerald-500'
                : pct >= 50
                  ? 'bg-amber-400'
                  : 'bg-rose-500';
            return (
              <div key={col.id} title={`${col.title}: ${pct}% madurez`}>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1 truncate text-center font-mono text-[9px] text-slate-500 dark:text-slate-400">
                  {col.mitreId.split(' ')[0]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* KPI 4: Repositorios Vinculados */}
      <div className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Repositorios Vinculados
          </span>
          <FolderGit2 className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
            {stats.uniqueReposCount}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            herramientas en GitHub
          </span>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
          SIEM YAML, Analizador Logs, OWASP, AWS IAM, Docker/K8s, Phishing ML, WAF y SBOM.
        </p>
      </div>
    </section>
  );
}
