import { describe, expect, it } from 'vitest';
import { MITRE_TECHNIQUES } from '../data/techniques';
import {
  buildNavigatorExportJson,
  computeCoverageStats,
  filterTechniques,
  getEffectiveStatus,
  getNextCoverageStatus,
  serializeNavigatorLayer,
} from './mitreEngine';

describe('mitreEngine', () => {
  it('calcula correctamente las estadísticas base de las 14 técnicas bancarias', () => {
    const stats = computeCoverageStats(MITRE_TECHNIQUES, {});

    expect(stats.total).toBe(14);
    expect(stats.covered).toBe(8);
    expect(stats.partial).toBe(4);
    expect(stats.gaps).toBe(2);
    expect(stats.activeDetectionCount).toBe(12);
    expect(stats.activeDetectionPercent).toBe(86);
    expect(stats.weightedCoveragePercent).toBe(71);
    expect(stats.tacticsCovered).toBe(6);
    expect(stats.totalTactics).toBe(6);
    expect(stats.uniqueReposCount).toBe(8);
    expect(stats.modifiedCount).toBe(0);
    expect(stats.perTactic['collection-c2'].gaps).toBe(2);
    expect(stats.perTactic['initial-access'].covered).toBe(3);
  });

  it('recalcula cobertura y métricas por táctica al simular cierre de brechas con overrides', () => {
    const overrides = {
      'T1071.004': 'cubierta' as const,
      T1486: 'cubierta' as const,
    };

    const stats = computeCoverageStats(MITRE_TECHNIQUES, overrides);

    expect(stats.covered).toBe(10);
    expect(stats.partial).toBe(4);
    expect(stats.gaps).toBe(0);
    expect(stats.activeDetectionPercent).toBe(100);
    expect(stats.weightedCoveragePercent).toBe(86);
    expect(stats.modifiedCount).toBe(2);
    expect(stats.perTactic['collection-c2'].covered).toBe(2);
    expect(stats.perTactic['collection-c2'].gaps).toBe(0);
    expect(stats.perTactic['collection-c2'].weightedPercent).toBe(83);
  });

  it('maneja un arreglo vacío de técnicas sin producir NaN', () => {
    const stats = computeCoverageStats([], {});

    expect(stats.total).toBe(0);
    expect(stats.activeDetectionPercent).toBe(0);
    expect(stats.weightedCoveragePercent).toBe(0);
    expect(stats.tacticsCovered).toBe(0);
  });

  it('cicla correctamente los estados de cobertura en el simulador', () => {
    expect(getNextCoverageStatus('brecha')).toBe('parcial');
    expect(getNextCoverageStatus('parcial')).toBe('cubierta');
    expect(getNextCoverageStatus('cubierta')).toBe('brecha');
  });

  it('filtra técnicas por ID MITRE, fuente de telemetría y repositorio vinculado', () => {
    const byId = filterTechniques(MITRE_TECHNIQUES, {}, 'T1110', 'ALL', 'ALL');
    expect(byId.map((t) => t.id)).toEqual(['T1110.003']);

    const byTelemetry = filterTechniques(MITRE_TECHNIQUES, {}, 'CloudTrail', 'ALL', 'ALL');
    expect(byTelemetry.length).toBeGreaterThanOrEqual(3);
    expect(byTelemetry.some((t) => t.id === 'T1562.008')).toBe(true);

    const byRepo = filterTechniques(
      MITRE_TECHNIQUES,
      {},
      'detector-phishing-urls-ml',
      'ALL',
      'ALL',
    );
    expect(byRepo.map((t) => t.id)).toEqual(['T1566']);
  });

  it('combina filtros de estado y severidad respetando los overrides de simulación', () => {
    const baselineCriticalGaps = filterTechniques(
      MITRE_TECHNIQUES,
      {},
      '',
      'brecha',
      'CRÍTICA',
    );
    expect(baselineCriticalGaps.map((t) => t.id)).toEqual(['T1486']);

    const afterClosingGap = filterTechniques(
      MITRE_TECHNIQUES,
      { T1486: 'cubierta' },
      '',
      'brecha',
      'CRÍTICA',
    );
    expect(afterClosingGap).toEqual([]);
    expect(getEffectiveStatus(MITRE_TECHNIQUES.find((t) => t.id === 'T1486')!, { T1486: 'cubierta' })).toBe(
      'cubierta',
    );
  });

  it('exporta una capa JSON compatible con MITRE ATT&CK Navigator v4.5', () => {
    const layer = buildNavigatorExportJson(MITRE_TECHNIQUES, {
      T1486: 'cubierta',
    });

    expect(layer.domain).toBe('enterprise-attack');
    expect(layer.versions.layer).toBe('4.5');
    expect(layer.techniques).toHaveLength(14);
    expect(layer.legendItems).toHaveLength(3);

    const ransomwareEntry = layer.techniques.find((t) => t.techniqueID === 'T1486');
    expect(ransomwareEntry).toBeDefined();
    expect(ransomwareEntry?.score).toBe(100);
    expect(ransomwareEntry?.color).toBe('#10b981');

    const dnsEntry = layer.techniques.find((t) => t.techniqueID === 'T1071.004');
    expect(dnsEntry?.score).toBe(0);
    expect(dnsEntry?.color).toBe('#ef4444');
  });

  it('serializa la capa Navigator a JSON válido con metadatos de cobertura', () => {
    const serialized = serializeNavigatorLayer(MITRE_TECHNIQUES, {});
    const parsed = JSON.parse(serialized) as {
      domain: string;
      techniques: unknown[];
      metadata: Array<{ name: string; value: string }>;
    };

    expect(parsed.domain).toBe('enterprise-attack');
    expect(parsed.techniques).toHaveLength(14);
    expect(parsed.metadata.some((m) => m.name === 'Madurez Ponderada')).toBe(true);
  });
});
