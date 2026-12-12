import { AlertTriangle, CheckCircle2, Eye, Layers } from "lucide-react";
import { PART_BY_ID } from "../data/catalog";
import { assemblyIssues, assemblyStats, useStudioStore } from "../store/useStudioStore";

export default function StatusBar({ onOpenValidation }: { onOpenValidation: () => void }) {
  const parts = useStudioStore((s) => s.parts);
  const selected = useStudioStore((s) => s.selected);
  const view = useStudioStore((s) => s.view);
  const stats = assemblyStats(parts);
  const issues = assemblyIssues(parts);

  const selectedLabel =
    selected.length === 0
      ? "No selection"
      : selected.length === 1
        ? (PART_BY_ID.get(selected[0])?.name ?? selected[0])
        : `${selected.length} components selected`;

  return (
    <footer className="menu-bar-blue flex h-[30px] shrink-0 items-center gap-3 overflow-hidden border-t px-3 font-mono text-[10px] text-slate-300">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="hidden text-gold-bright/80 sm:inline">SEL</span>
        <span
          className="truncate text-white"
          data-testid="status-selected"
          title={selected.length > 1 ? selected.map((id) => PART_BY_ID.get(id)?.name ?? id).join(", ") : selectedLabel}
        >
          {selectedLabel}
        </span>
      </div>

      <span className="hidden h-3 w-px shrink-0 bg-gold-bright/30 sm:block" aria-hidden="true" />

      <div className="flex shrink-0 items-center gap-2.5">
        <span className="flex items-center gap-1" title="Total components">
          <Layers size={11} className="text-gold-bright/80" aria-hidden="true" />
          <span className="text-slate-200" data-testid="status-total">
            {stats.total} total
          </span>
        </span>
        <span className="flex items-center gap-1" title="Installed components">
          <Eye size={11} className="text-ok-bright" aria-hidden="true" />
          <span className="text-ok-bright" data-testid="status-installed">
            {stats.installed} installed
          </span>
        </span>
        <span className="hidden items-center gap-1 sm:flex" title="Missing components">
          <span className="text-gold-bright">{stats.missing} missing</span>
        </span>
      </div>

      <span className="hidden h-3 w-px shrink-0 bg-gold-bright/30 md:block" aria-hidden="true" />

      <button
        type="button"
        onClick={onOpenValidation}
        className="hidden shrink-0 items-center gap-1.5 text-slate-200 transition-colors hover:text-white md:flex"
        data-testid="button-status-completion"
      >
        <span className="text-gold-bright/85">ASM</span>
        <span className="relative h-1.5 w-16 overflow-hidden rounded border border-gold-bright/25 bg-aero-950" aria-hidden="true">
          <span
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-ok-bright via-sky-400 to-gold-bright"
            style={{ width: `${stats.completion * 100}%` }}
          />
        </span>
        <span className="text-gold-soft" data-testid="status-completion">
          {Math.round(stats.completion * 100)}%
        </span>
      </button>

      <span className="ml-auto hidden shrink-0 items-center gap-1 sm:flex" title="Camera view">
        <span className="text-gold-bright/80">CAM</span>
        <span className="text-slate-100" data-testid="status-camera">
          {view.cameraView}
        </span>
      </span>

      <button
        type="button"
        onClick={onOpenValidation}
        className={`ml-auto hidden shrink-0 items-center gap-1 sm:ml-0 sm:flex ${
          issues.length ? "text-gold-bright hover:text-gold-soft" : "text-ok-bright hover:text-white"
        }`}
        data-testid="button-status-issues"
      >
        {issues.length ? <AlertTriangle size={11} aria-hidden="true" /> : <CheckCircle2 size={11} aria-hidden="true" />}
        {issues.length ? `${issues.length} issue${issues.length > 1 ? "s" : ""}` : "No parent issues"}
      </button>

      <span className="hidden shrink-0 text-slate-300/75 xl:inline">Conceptual geometry · not certified</span>
    </footer>
  );
}
