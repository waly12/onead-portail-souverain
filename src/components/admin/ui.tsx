"use client";
// Primitives présentationnelles de l'admin (sans état global) : boutons, badges,
// états vides, spinner, hôte de toasts, modale de confirmation.
import { Icon } from "./icons";

export type ToastKind = "success" | "error" | "info";
export type Toast = { id: number; kind: ToastKind; msg: string };

export function Btn({
  children, onClick, variant = "primary", size = "md", icon, type = "button", disabled, full,
}: {
  children?: React.ReactNode; onClick?: () => void; variant?: "primary" | "ghost" | "soft" | "danger" | "success";
  size?: "sm" | "md"; icon?: string; type?: "button" | "submit"; disabled?: boolean; full?: boolean;
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary disabled:opacity-50 disabled:pointer-events-none";
  const sizes = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm";
  const variants: Record<string, string> = {
    primary: "text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/25",
    success: "text-white bg-onead-success hover:bg-onead-success/90 shadow-lg shadow-onead-success/25",
    danger: "text-white bg-onead-danger hover:bg-onead-danger/90 shadow-lg shadow-onead-danger/25",
    soft: "text-onead-primary bg-onead-primary/10 hover:bg-onead-primary/15",
    ghost: "text-gray-600 hover:text-onead-primary hover:bg-gray-100",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes} ${variants[variant]} ${full ? "w-full" : ""}`}>
      {icon ? <Icon name={icon} size={size === "sm" ? 14 : 16} /> : null}
      {children}
    </button>
  );
}

export function IconBtn({ icon, onClick, label, variant = "ghost", disabled }: { icon: string; onClick?: () => void; label: string; variant?: "ghost" | "danger" | "success"; disabled?: boolean }) {
  const v = variant === "danger" ? "text-onead-danger hover:bg-onead-danger/10" : variant === "success" ? "text-onead-success hover:bg-onead-success/10" : "text-gray-500 hover:text-onead-primary hover:bg-gray-100";
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary disabled:opacity-40 disabled:pointer-events-none ${v}`}>
      <Icon name={icon} size={17} />
    </button>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  publie: { label: "Publié", cls: "bg-emerald-100 text-emerald-700" },
  brouillon: { label: "Brouillon", cls: "bg-amber-100 text-amber-700" },
  archive: { label: "Archivé", cls: "bg-gray-200 text-gray-600" },
  ouvert: { label: "Ouvert", cls: "bg-blue-100 text-blue-700" },
  clos: { label: "Clos", cls: "bg-gray-200 text-gray-600" },
  attribue: { label: "Attribué", cls: "bg-purple-100 text-purple-700" },
  nominal: { label: "Nominal", cls: "bg-emerald-100 text-emerald-700" },
  perturbation: { label: "Perturbation", cls: "bg-amber-100 text-amber-700" },
  coupure: { label: "Coupure", cls: "bg-red-100 text-red-700" },
  urgence: { label: "Urgence", cls: "bg-rose-100 text-rose-700" },
  nouveau: { label: "Nouveau", cls: "bg-blue-100 text-blue-700" },
  traite: { label: "Traité", cls: "bg-emerald-100 text-emerald-700" },
};

export function StatusBadge({ value }: { value: string }) {
  const s = STATUS[value] || { label: value, cls: "bg-gray-100 text-gray-600" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.cls}`}>{s.label}</span>;
}

export function RoleBadge({ role, isSuper }: { role: "admin" | "editor"; isSuper?: boolean }) {
  if (isSuper) return (
    <span className="inline-flex items-center gap-1 rounded-full bg-onead-green/15 px-2.5 py-0.5 text-[11px] font-bold text-onead-green-dark">
      <Icon name="ShieldCheck" size={12} /> Super-administrateur
    </span>
  );
  return role === "admin" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-onead-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-onead-primary">
      <Icon name="ShieldCheck" size={12} /> Administrateur
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-onead-secondary/15 px-2.5 py-0.5 text-[11px] font-bold text-onead-primary">
      <Icon name="Pencil" size={12} /> Éditeur
    </span>
  );
}

export function Spinner() {
  return <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-onead-primary/30 border-t-onead-primary" />;
}

export function EmptyState({ icon = "Sparkles", title, hint, action }: { icon?: string; title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-white/60 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-onead-secondary/10 text-onead-secondary">
        <Icon name={icon} size={26} />
      </div>
      <p className="text-base font-bold text-onead-primary">{title}</p>
      {hint ? <p className="mt-1 max-w-xs text-sm text-gray-500">{hint}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ToastHost({ toasts, onClose }: { toasts: Toast[]; onClose: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[200] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} role="status" onClick={() => onClose(t.id)}
          className={`admin-toast pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-2xl ${
            t.kind === "success" ? "bg-onead-success" : t.kind === "error" ? "bg-onead-danger" : "bg-onead-dark"
          }`}>
          <Icon name={t.kind === "success" ? "Check" : t.kind === "error" ? "AlertTriangle" : "CircleDot"} size={18} />
          <span className="flex-1">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export function ConfirmModal({
  open, title, message, danger, confirmLabel = "Confirmer", onConfirm, onCancel,
}: {
  open: boolean; title: string; message?: string; danger?: boolean; confirmLabel?: string; onConfirm: () => void; onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center bg-onead-dark/60 p-4 backdrop-blur-sm admin-fade" onClick={onCancel}>
      <div className="admin-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${danger ? "bg-onead-danger/10 text-onead-danger" : "bg-onead-secondary/10 text-onead-secondary"}`}>
          <Icon name={danger ? "AlertTriangle" : "HelpCircle"} size={26} />
        </div>
        <h3 className="text-lg font-black text-onead-primary">{title}</h3>
        {message ? <p className="mt-1.5 text-sm text-gray-500">{message}</p> : null}
        <div className="mt-6 flex gap-3">
          <Btn variant="ghost" full onClick={onCancel}>Annuler</Btn>
          <Btn variant={danger ? "danger" : "primary"} full onClick={onConfirm}>{confirmLabel}</Btn>
        </div>
      </div>
    </div>
  );
}
