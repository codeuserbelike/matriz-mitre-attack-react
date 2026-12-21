import { useEffect, useMemo, useState } from 'react';
import { MITRE_TECHNIQUES } from './data/techniques';
import type {
  CoverageStatus,
  MitreTechnique,
  SeverityFilter,
  StatusFilter,
  StatusOverrides,
} from './types/mitre';
import {
  computeCoverageStats,
  filterTechniques,
  getEffectiveStatus,
  serializeNavigatorLayer,
} from './utils/mitreEngine';
import { Header } from './components/Header';
import { KpiStrip } from './components/KpiStrip';
import { RepoStrip } from './components/RepoStrip';
import { FilterBar } from './components/FilterBar';
import { MatrixBoard } from './components/MatrixBoard';
import { TechniqueDrawer } from './components/TechniqueDrawer';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');
  const [simulationMode, setSimulationMode] = useState(false);
  const [overrides, setOverrides] = useState<StatusOverrides>({});
  const [selectedTechnique, setSelectedTechnique] = useState<MitreTechnique | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const baselineStats = useMemo(
    () => computeCoverageStats(MITRE_TECHNIQUES, {}),
    [],
  );

  const stats = useMemo(
    () => computeCoverageStats(MITRE_TECHNIQUES, overrides),
    [overrides],
  );

  const visibleTechniques = useMemo(
    () =>
      filterTechniques(
        MITRE_TECHNIQUES,
        overrides,
        query,
        statusFilter,
        severityFilter,
      ),
    [overrides, query, statusFilter, severityFilter],
  );

  const handleStatusChange = (techniqueId: string, nextStatus: CoverageStatus) => {
    setOverrides((prev) => {
      const target = MITRE_TECHNIQUES.find((t) => t.id === techniqueId);
      const next = { ...prev };
      if (target && target.defaultStatus === nextStatus) {
        delete next[techniqueId];
      } else {
        next[techniqueId] = nextStatus;
      }
      return next;
    });
  };

  const handleResetSimulation = () => {
    setOverrides({});
  };

  const handleClearFilters = () => {
    setQuery('');
    setStatusFilter('ALL');
    setSeverityFilter('ALL');
  };

  const handleExportNavigator = () => {
    const jsonContent = serializeNavigatorLayer(MITRE_TECHNIQUES, overrides);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'matriz-mitre-attack-banca-navigator.json';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2200);
  };

  const selectedStatus = selectedTechnique
    ? getEffectiveStatus(selectedTechnique, overrides)
    : 'cubierta';
  const selectedIsModified = selectedTechnique
    ? overrides[selectedTechnique.id] !== undefined &&
      overrides[selectedTechnique.id] !== selectedTechnique.defaultStatus
    : false;

  return (
    <div className="soc-grid-bg min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onExportNavigator={handleExportNavigator}
        exportSuccess={exportSuccess}
        simulationMode={simulationMode}
      />

      <main className="mx-auto max-w-[1600px] space-y-5 px-4 py-6 sm:px-6">
        <KpiStrip stats={stats} baselineStats={baselineStats} />

        <RepoStrip
          activeQuery={query}
          onSelectRepoFilter={(repoName) => setQuery(repoName)}
        />

        <FilterBar
          query={query}
          onQueryChange={setQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          severityFilter={severityFilter}
          onSeverityFilterChange={setSeverityFilter}
          simulationMode={simulationMode}
          onToggleSimulationMode={() => setSimulationMode((prev) => !prev)}
          onResetSimulation={handleResetSimulation}
          stats={stats}
          visibleCount={visibleTechniques.length}
        />

        <MatrixBoard
          techniques={visibleTechniques}
          overrides={overrides}
          stats={stats}
          simulationMode={simulationMode}
          onSelectTechnique={setSelectedTechnique}
          onStatusChange={handleStatusChange}
          onClearFilters={handleClearFilters}
        />
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white/80 py-5 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/80 dark:text-slate-400">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            Matriz MITRE ATT&amp;CK Banca &amp; Playbooks SOC — 100% Client-Side · React + TypeScript
          </span>
          <span>
            Desarrollado por{' '}
            <a
              href="https://github.com/codeuserbelike"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
            >
              Orlando Mo Chen
            </a>{' '}
            · Licencia MIT (2026)
          </span>
        </div>
      </footer>

      <TechniqueDrawer
        technique={selectedTechnique}
        status={selectedStatus}
        isModified={selectedIsModified}
        onClose={() => setSelectedTechnique(null)}
        onStatusChange={handleStatusChange}
        onExportNavigator={handleExportNavigator}
      />
    </div>
  );
}
