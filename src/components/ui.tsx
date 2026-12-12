import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export function IconButton({
  label,
  onClick,
  active = false,
  disabled = false,
  children,
  className = "",
  testId,
}: {
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? "border-gold-bright/75 bg-gold-bright/20 text-gold-soft"
          : "border-transparent text-slate-200 hover:border-gold-bright/40 hover:bg-white/10 hover:text-white"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function ToolButton({
  label,
  onClick,
  active = false,
  disabled = false,
  icon,
  text,
  testId,
}: {
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  icon: ReactNode;
  text: string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded border px-2 text-[12px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? "border-gold-bright/75 bg-gold-bright/20 text-gold-soft"
          : "border-transparent text-slate-200 hover:border-gold-bright/35 hover:bg-white/10 hover:text-white"
      }`}
    >
      {icon}
      <span className="hidden xl:inline">{text}</span>
    </button>
  );
}

export function Section({
  title,
  aside,
  children,
  className = "",
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`border-b border-line/70 px-3.5 py-3 ${className}`}>
      <header className="mb-2 flex items-center justify-between gap-2">
        <h3 className="divider-label">{title}</h3>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  testId,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  testId?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-testid={testId}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 py-1 text-left text-[12px] text-fg-muted transition-colors hover:text-fg disabled:opacity-40"
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`relative h-[16px] w-[28px] shrink-0 rounded-full border transition-colors ${
          checked ? "border-ok bg-ok/25" : "border-line-strong bg-ink-800"
        }`}
      >
        <span
          className={`absolute top-[2px] h-[10px] w-[10px] rounded-full transition-all ${
            checked ? "left-[14px] bg-ok" : "left-[2px] bg-fg-faint"
          }`}
        />
      </span>
    </button>
  );
}

export function NumberInput({
  value,
  onCommit,
  step = 0.1,
  disabled = false,
  label,
  testId,
}: {
  value: number;
  onCommit: (next: number) => void;
  step?: number;
  disabled?: boolean;
  label: string;
  testId?: string;
}) {
  const format = (n: number) => String(Number(n.toFixed(3)));
  const [draft, setDraft] = useState(format(value));
  useEffect(() => setDraft(format(value)), [value]);

  const commit = () => {
    const next = Number(draft);
    if (draft.trim() === "" || !Number.isFinite(next)) {
      setDraft(format(value));
      return;
    }
    onCommit(next);
  };

  return (
    <label className="block min-w-0">
      <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-fg-faint">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        className="field-input"
        aria-label={label}
        disabled={disabled}
        value={draft}
        data-testid={testId}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
          if (e.key === "Escape") {
            setDraft(format(value));
            e.currentTarget.blur();
          }
        }}
      />
    </label>
  );
}

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  width = 620,
  testId,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  width?: number;
  testId?: string;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="modal-card outline-none"
        style={{ maxWidth: width }}
        data-testid={testId}
      >
        <header className="menu-bar-blue flex items-start justify-between gap-4 border-b px-4 py-3">
          <div>
            <h2 id={titleId} className="text-[15px] font-semibold tracking-tight text-white">
              {title}
            </h2>
            {subtitle ? <p className="mt-0.5 text-[12px] leading-snug text-slate-200">{subtitle}</p> : null}
          </div>
          <IconButton label="Close dialog" onClick={onClose} testId="button-close-dialog">
            <X size={15} />
          </IconButton>
        </header>
        <div className="panel-silver max-h-[min(76vh,720px)] overflow-y-auto px-4 py-3.5">{children}</div>
      </div>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  testId,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  testId?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className="inline-flex h-8 items-center justify-center rounded border border-gold-deep/60 bg-gradient-to-b from-[#ecc45e] to-[#cfa036] px-3 text-[12px] font-semibold text-aero-950 shadow-sm transition-colors hover:from-[#f3cf6f] hover:to-[#d9aa3e] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  disabled = false,
  danger = false,
  testId,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  testId?: string;
  className?: string;
}) {
  return (
    <button
      type={typeOrButton()}
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className={`inline-flex h-7 items-center justify-center gap-1 rounded border px-2 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        danger
          ? "border-bad/40 bg-bad/5 text-bad hover:border-bad/70 hover:bg-bad/15"
          : "border-line-strong bg-white/60 text-fg-muted hover:border-accent/60 hover:bg-accent/10 hover:text-aero-950"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function typeOrButton(): "button" {
  return "button";
}
