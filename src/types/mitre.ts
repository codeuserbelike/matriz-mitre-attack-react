export type TacticId =
  | 'reconnaissance'
  | 'initial-access'
  | 'persistence-privesc'
  | 'defense-evasion'
  | 'credential-access'
  | 'collection-c2';

export type CoverageStatus = 'cubierta' | 'parcial' | 'brecha';

export type Severity = 'CRÍTICA' | 'ALTA' | 'MEDIA';

export type StatusFilter = 'ALL' | CoverageStatus;

export type SeverityFilter = 'ALL' | Severity;

export type StatusOverrides = Record<string, CoverageStatus>;

export interface TacticColumn {
  id: TacticId;
  mitreId: string;
  navigatorTactic: string;
  title: string;
  spanishSubtitle: string;
  description: string;
}

export interface LinkedRepo {
  name: string;
  url: string;
  category: string;
  summary: string;
}

export interface DetectionRule {
  format:
    | 'Sigma YAML'
    | 'SQL / SIEM'
    | 'Regex / WAF'
    | 'Python / ML'
    | 'OPA / K8s'
    | 'IAM Policy Audit'
    | 'SBOM / SCA';
  ruleName: string;
  code: string;
}

export interface SocPlaybook {
  contencion: string;
  erradicacion: string;
  recuperacion: string;
  slaMinutos: number;
}

export interface MitreTechnique {
  id: string;
  name: string;
  spanishName: string;
  tacticId: TacticId;
  navigatorTactic: string;
  severity: Severity;
  defaultStatus: CoverageStatus;
  mitreUrl: string;
  bankingScenario: string;
  telemetrySources: string[];
  detectionRule: DetectionRule;
  repo: LinkedRepo;
  playbook: SocPlaybook;
}

export interface TacticCoverageStat {
  tacticId: TacticId;
  total: number;
  covered: number;
  partial: number;
  gaps: number;
  activeCount: number;
  activePercent: number;
  weightedPercent: number;
}

export interface CoverageStats {
  total: number;
  covered: number;
  partial: number;
  gaps: number;
  activeDetectionCount: number;
  activeDetectionPercent: number;
  fullCoveragePercent: number;
  weightedCoveragePercent: number;
  tacticsCovered: number;
  totalTactics: number;
  tacticsCoveragePercent: number;
  uniqueReposCount: number;
  modifiedCount: number;
  perTactic: Record<TacticId, TacticCoverageStat>;
}

export interface NavigatorTechniqueEntry {
  techniqueID: string;
  tactic: string;
  score: number;
  color: string;
  comment: string;
  enabled: boolean;
  metadata: Array<{ name: string; value: string }>;
}

export interface NavigatorLayerJson {
  name: string;
  versions: {
    attack: string;
    navigator: string;
    layer: string;
  };
  domain: 'enterprise-attack';
  description: string;
  sorting: number;
  layout: {
    layout: string;
    aggregateFunction: string;
    showID: boolean;
    showName: boolean;
  };
  hideDisabled: boolean;
  techniques: NavigatorTechniqueEntry[];
  gradient: {
    colors: string[];
    minValue: number;
    maxValue: number;
  };
  legendItems: Array<{ label: string; color: string }>;
  metadata: Array<{ name: string; value: string }>;
}
