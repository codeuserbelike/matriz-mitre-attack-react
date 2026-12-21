import type {
  CoverageStats,
  CoverageStatus,
  MitreTechnique,
  NavigatorLayerJson,
  SeverityFilter,
  StatusFilter,
  StatusOverrides,
  TacticCoverageStat,
  TacticId,
} from '../types/mitre';
import { TACTIC_COLUMNS } from '../data/techniques';

const STATUS_SCORE: Record<CoverageStatus, number> = {
  cubierta: 100,
  parcial: 50,
  brecha: 0,
};

const STATUS_NAVIGATOR_COLOR: Record<CoverageStatus, string> = {
  cubierta: '#10b981',
  parcial: '#f59e0b',
  brecha: '#ef4444',
};

const STATUS_LABEL_ES: Record<CoverageStatus, string> = {
  cubierta: 'Cubierta (Detección Activa)',
  parcial: 'Parcial (Monitoreo en Progreso)',
  brecha: 'Brecha / Roadmap',
};

export function getEffectiveStatus(
  technique: MitreTechnique,
  overrides: StatusOverrides,
): CoverageStatus {
  return overrides[technique.id] ?? technique.defaultStatus;
}

export function getNextCoverageStatus(current: CoverageStatus): CoverageStatus {
  switch (current) {
    case 'brecha':
      return 'parcial';
    case 'parcial':
      return 'cubierta';
    case 'cubierta':
      return 'brecha';
  }
}

export function computeCoverageStats(
  techniques: MitreTechnique[],
  overrides: StatusOverrides = {},
): CoverageStats {
  const perTactic = {} as Record<TacticId, TacticCoverageStat>;

  for (const col of TACTIC_COLUMNS) {
    perTactic[col.id] = {
      tacticId: col.id,
      total: 0,
      covered: 0,
      partial: 0,
      gaps: 0,
      activeCount: 0,
      activePercent: 0,
      weightedPercent: 0,
    };
  }

  let covered = 0;
  let partial = 0;
  let gaps = 0;
  let modifiedCount = 0;
  const repoSet = new Set<string>();

  for (const tech of techniques) {
    const status = getEffectiveStatus(tech, overrides);
    if (overrides[tech.id] && overrides[tech.id] !== tech.defaultStatus) {
      modifiedCount += 1;
    }

    repoSet.add(tech.repo.name);

    const tacticStat = perTactic[tech.tacticId];
    if (tacticStat) {
      tacticStat.total += 1;
    }

    if (status === 'cubierta') {
      covered += 1;
      if (tacticStat) tacticStat.covered += 1;
    } else if (status === 'parcial') {
      partial += 1;
      if (tacticStat) tacticStat.partial += 1;
    } else {
      gaps += 1;
      if (tacticStat) tacticStat.gaps += 1;
    }
  }

  let tacticsCovered = 0;
  for (const col of TACTIC_COLUMNS) {
    const stat = perTactic[col.id];
    stat.activeCount = stat.covered + stat.partial;
    stat.activePercent =
      stat.total > 0 ? Math.round((stat.activeCount / stat.total) * 100) : 0;
    stat.weightedPercent =
      stat.total > 0
        ? Math.round(((stat.covered + stat.partial * 0.5) / stat.total) * 100)
        : 0;
    if (stat.activeCount > 0) {
      tacticsCovered += 1;
    }
  }

  const total = techniques.length;
  const activeDetectionCount = covered + partial;
  const activeDetectionPercent =
    total > 0 ? Math.round((activeDetectionCount / total) * 100) : 0;
  const fullCoveragePercent =
    total > 0 ? Math.round((covered / total) * 100) : 0;
  const weightedCoveragePercent =
    total > 0 ? Math.round(((covered + partial * 0.5) / total) * 100) : 0;
  const totalTactics = TACTIC_COLUMNS.length;
  const tacticsCoveragePercent =
    totalTactics > 0 ? Math.round((tacticsCovered / totalTactics) * 100) : 0;

  return {
    total,
    covered,
    partial,
    gaps,
    activeDetectionCount,
    activeDetectionPercent,
    fullCoveragePercent,
    weightedCoveragePercent,
    tacticsCovered,
    totalTactics,
    tacticsCoveragePercent,
    uniqueReposCount: repoSet.size,
    modifiedCount,
    perTactic,
  };
}

export function filterTechniques(
  techniques: MitreTechnique[],
  overrides: StatusOverrides,
  query: string,
  statusFilter: StatusFilter,
  severityFilter: SeverityFilter,
): MitreTechnique[] {
  const normalizedQuery = query.trim().toLowerCase();

  return techniques.filter((tech) => {
    const effectiveStatus = getEffectiveStatus(tech, overrides);

    if (statusFilter !== 'ALL' && effectiveStatus !== statusFilter) {
      return false;
    }

    if (severityFilter !== 'ALL' && tech.severity !== severityFilter) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const searchableFields = [
      tech.id,
      tech.name,
      tech.spanishName,
      tech.tacticId,
      tech.bankingScenario,
      tech.repo.name,
      tech.repo.category,
      tech.detectionRule.format,
      tech.detectionRule.ruleName,
      ...tech.telemetrySources,
    ];

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalizedQuery),
    );
  });
}

export function buildNavigatorExportJson(
  techniques: MitreTechnique[],
  overrides: StatusOverrides = {},
): NavigatorLayerJson {
  const stats = computeCoverageStats(techniques, overrides);

  return {
    name: 'Matriz MITRE ATT&CK Banca & SOC — Cobertura Defensiva',
    versions: {
      attack: '15',
      navigator: '5.1.0',
      layer: '4.5',
    },
    domain: 'enterprise-attack',
    description: `Cobertura defensiva bancaria: ${stats.covered} cubiertas, ${stats.partial} parciales, ${stats.gaps} brechas (Madurez ponderada: ${stats.weightedCoveragePercent}%).`,
    sorting: 3,
    layout: {
      layout: 'side',
      aggregateFunction: 'average',
      showID: true,
      showName: true,
    },
    hideDisabled: false,
    techniques: techniques.map((tech) => {
      const status = getEffectiveStatus(tech, overrides);
      return {
        techniqueID: tech.id,
        tactic: tech.navigatorTactic,
        score: STATUS_SCORE[status],
        color: STATUS_NAVIGATOR_COLOR[status],
        comment: `${STATUS_LABEL_ES[status]} | Repo: ${tech.repo.name} | SLA SOC: ${tech.playbook.slaMinutos} min`,
        enabled: true,
        metadata: [
          { name: 'Estado', value: status },
          { name: 'Severidad', value: tech.severity },
          { name: 'Repositorio', value: tech.repo.url },
          { name: 'Telemetría', value: tech.telemetrySources.join(', ') },
        ],
      };
    }),
    gradient: {
      colors: ['#ef4444', '#f59e0b', '#10b981'],
      minValue: 0,
      maxValue: 100,
    },
    legendItems: [
      { label: 'Cubierta (Detección Activa)', color: '#10b981' },
      { label: 'Parcial (Monitoreo en Progreso)', color: '#f59e0b' },
      { label: 'Brecha / Roadmap', color: '#ef4444' },
    ],
    metadata: [
      { name: 'Autor', value: 'Orlando Mo Chen' },
      {
        name: 'Cobertura Activa',
        value: `${stats.activeDetectionCount}/${stats.total} (${stats.activeDetectionPercent}%)`,
      },
      {
        name: 'Madurez Ponderada',
        value: `${stats.weightedCoveragePercent}%`,
      },
    ],
  };
}

export function serializeNavigatorLayer(
  techniques: MitreTechnique[],
  overrides: StatusOverrides = {},
): string {
  return JSON.stringify(buildNavigatorExportJson(techniques, overrides), null, 2);
}
