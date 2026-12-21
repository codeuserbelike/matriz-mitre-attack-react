import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Radio,
  ShieldAlert,
  Timer,
  X,
} from 'lucide-react';
import { TACTIC_COLUMNS } from '../data/techniques';
import type { CoverageStatus, MitreTechnique } from '../types/mitre';

interface TechniqueDrawerProps {
  technique: MitreTechnique | null;
  status: CoverageStatus;
  isModified: boolean;
  onClose: () => void;
  onStatusChange: (techniqueId: string, nextStatus: CoverageStatus) => void;
  onExportNavigator: () => void;
}

const STATUS_OPTIONS: Array<{
  value: CoverageStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: 'cubierta',
    label: 'Cubierta',
    activeClass: 'border-emerald-500 bg-emerald-600 text-white',
  },
  {
    value: 'parcial',
    label: 'Parcial',
    activeClass: 'border-amber-400 bg-amber-500 text-slate-950',
  },
  {
    value: 'brecha',
    label: 'Brecha / Roadmap',
    activeClass: 'border-rose-500 bg-rose-600 text-white',
  },
];

export function TechniqueDrawer({
  technique,
  status,
  isModified,
  onClose,
  onStatusChange,
  onExportNavigator,
}: TechniqueDrawerProps) {
  const [copiedRule, setCopiedRule] = useState(false);

  useEffect(() => {
    setCopiedRule(false);
  }, [technique?.id]);

  useEffect(() => {
    if (!technique) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [technique, onClose]);

  if (!technique) return null;

  const tactic = TACTIC_COLUMNS.find((c) => c.id === technique.tacticId);

  const handleCopyRule = async () => {
    try {
      await navigator.clipboard.writeText(technique.detectionRule.code);
      setCopiedRule(true);
      window.setTimeout(() => setCopiedRule(false), 1800);
    } catch {
      setCopiedRule(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-technique-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        {/* Header del Drawer */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-700 dark:text-cyan-300">
                {technique.id}
              </span>
              {tactic && (
                <span className="rounded bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {tactic.title} ({tactic.mitreId})
                </span>
              )}
              <span
                className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                  technique.severity === 'CRÍTICA'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : technique.severity === 'ALTA'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                }`}
              >
                {technique.severity}
              </span>
            </div>

            <h2
              id="drawer-technique-title"
              className="mt-2 text-lg font-bold text-slate-900 dark:text-white"
            >
              {technique.name}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {technique.spanishName}
            </p>
            <a
              href={technique.mitreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-cyan-600 hover:underline dark:text-cyan-400"
            >
              Ver ficha oficial en MITRE ATT&amp;CK
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de detalle"
            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contenido Scrollable */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Estado de Cobertura + Simulación rápida */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Estado de Cobertura {isModified ? '(Simulado)' : '(Base)'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {status === 'cubierta' && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                )}
                {status === 'parcial' && (
                  <Clock className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                )}
                {status === 'brecha' && (
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                )}
                {status === 'cubierta'
                  ? 'Detección Activa'
                  : status === 'parcial'
                    ? 'Cobertura Parcial'
                    : 'Brecha / Roadmap'}
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onStatusChange(technique.id, opt.value)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? opt.activeClass
                        : 'border-slate-300 bg-white text-slate-700 hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Escenario de Amenaza Bancaria */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <ShieldAlert className="h-4 w-4 text-rose-500" aria-hidden="true" />
              Escenario de Amenaza Bancaria
            </h3>
            <p className="mt-2 rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
              {technique.bankingScenario}
            </p>
          </div>

          {/* Fuentes de Telemetría */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <Radio className="h-4 w-4 text-cyan-500" aria-hidden="true" />
              Fuentes de Telemetría Requeridas
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {technique.telemetrySources.map((src) => (
                <span
                  key={src}
                  className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>

          {/* Lógica de Detección */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                <Code2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                Lógica de Detección ({technique.detectionRule.format})
              </h3>
              <button
                type="button"
                onClick={handleCopyRule}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {copiedRule ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                    Copiada
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copiar regla
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {technique.detectionRule.ruleName}
            </p>
            <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300 shadow-inner">
              <code>{technique.detectionRule.code}</code>
            </pre>
          </div>

          {/* Repositorio Vinculado */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <FolderGit2 className="h-4 w-4 text-sky-500" aria-hidden="true" />
              Repositorio de Implementación (GitHub)
            </h3>
            <a
              href={technique.repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-cyan-500 hover:bg-cyan-500/5 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-cyan-400"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-cyan-700 dark:text-cyan-300">
                    codeuserbelike/{technique.repo.name}
                  </span>
                  <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {technique.repo.category}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {technique.repo.summary}
                </p>
              </div>
              <ExternalLink
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Playbook SOC (3 pasos NIST SP 800-61) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Playbook de Respuesta a Incidentes SOC (NIST SP 800-61)
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <Timer className="h-3 w-3" aria-hidden="true" />
                SLA Contención: {technique.playbook.slaMinutos} min
              </span>
            </div>

            <ol className="mt-3 space-y-2.5">
              <li className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5">
                <div className="font-mono text-xs font-bold uppercase text-rose-700 dark:text-rose-300">
                  1. Contención
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {technique.playbook.contencion}
                </p>
              </li>
              <li className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                <div className="font-mono text-xs font-bold uppercase text-amber-700 dark:text-amber-300">
                  2. Erradicación
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {technique.playbook.erradicacion}
                </p>
              </li>
              <li className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                <div className="font-mono text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  3. Recuperación
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {technique.playbook.recuperacion}
                </p>
              </li>
            </ol>
          </div>
        </div>

        {/* Footer del Drawer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={onExportNavigator}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar Matriz JSON (Navigator)
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
