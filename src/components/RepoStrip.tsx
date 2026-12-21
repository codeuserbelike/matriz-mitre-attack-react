import { ExternalLink, Filter, GitBranch } from 'lucide-react';
import { ALL_LINKED_REPOS } from '../data/techniques';

interface RepoStripProps {
  activeQuery: string;
  onSelectRepoFilter: (repoName: string) => void;
}

export function RepoStrip({ activeQuery, onSelectRepoFilter }: RepoStripProps) {
  return (
    <section
      aria-label="Repositorios de seguridad vinculados"
      className="rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Ecosistema de Detección Vinculado (codeuserbelike)
          </h2>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Filtra la matriz por repositorio o abre el código fuente en GitHub
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {ALL_LINKED_REPOS.map((repo) => {
          const isActive = activeQuery.trim().toLowerCase() === repo.name.toLowerCase();
          return (
            <div
              key={repo.name}
              className={`inline-flex items-center overflow-hidden rounded-lg border text-xs transition ${
                isActive
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectRepoFilter(isActive ? '' : repo.name)}
                title={`Filtrar técnicas cubiertas por ${repo.name}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-medium focus:outline-none"
              >
                <Filter className="h-3 w-3 opacity-70" aria-hidden="true" />
                {repo.name}
              </button>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Abrir ${repo.name} en GitHub`}
                aria-label={`Abrir repositorio ${repo.name} en GitHub`}
                className="border-l border-slate-200/80 px-2 py-1 text-slate-500 transition hover:bg-cyan-500/10 hover:text-cyan-600 dark:border-slate-700/80 dark:text-slate-400 dark:hover:text-cyan-300"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
