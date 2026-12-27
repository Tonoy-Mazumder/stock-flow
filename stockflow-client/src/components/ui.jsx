import { FiX } from "react-icons/fi";

const fieldClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

export function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "border-primary bg-primary text-white hover:bg-primary-dark",
    secondary: "border-line bg-surface text-ink hover:bg-bg",
    ghost: "border-transparent bg-transparent text-ink hover:bg-bg",
    danger: "border-danger bg-danger text-white hover:bg-red-700",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.primary} ${className}`}
      {...props}
    />
  );
}

export function IconButton({ label, className = "", ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`rounded-md p-1.5 text-muted transition-colors hover:bg-bg hover:text-ink ${className}`}
      {...props}
    />
  );
}

export function Input({ label, hint, className = "", ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-[13px] font-medium text-ink">{label}</span>}
      <input className={`${fieldClass} ${className}`} {...props} />
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Select({ label, children, className = "", ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-[13px] font-medium text-ink">{label}</span>}
      <select className={`${fieldClass} ${className}`} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Textarea({ label, className = "", ...props }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-[13px] font-medium text-ink">{label}</span>}
      <textarea className={`${fieldClass} ${className}`} rows={3} {...props} />
    </label>
  );
}

export const Card = ({ className = "", children }) => (
  <div className={`rounded-xl border border-line bg-surface ${className}`}>{children}</div>
);

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 ${className}`}>
      <div>
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Badge({ tone = "neutral", children, className = "" }) {
  const tones = {
    neutral: "bg-bg text-muted border-line",
    success: "bg-emerald-50 text-success border-emerald-100",
    warning: "bg-amber-50 text-warning border-amber-100",
    danger: "bg-red-50 text-danger border-red-100",
    primary: "bg-primary-soft text-primary border-orange-100",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.neutral} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {children}
    </span>
  );
}

export function StatusBadge({ status, quantity, minStockLevel }) {
  let label = status;
  let tone = "success";

  if (quantity !== undefined) {
    if (quantity === 0) {
      label = "Out of stock";
      tone = "danger";
    } else if (minStockLevel !== undefined && quantity <= minStockLevel) {
      label = "Low stock";
      tone = "warning";
    } else {
      label = status === "inactive" ? "Inactive" : "In stock";
      tone = status === "inactive" ? "neutral" : "success";
    }
  } else if (label === "active") {
    label = "Active";
    tone = "success";
  } else if (label === "inactive") {
    label = "Inactive";
    tone = "neutral";
  } else if (["Stock In", "Return"].includes(label)) {
    tone = "success";
  } else if (label === "Stock Out") {
    tone = "danger";
  } else if (label === "Adjustment") {
    tone = "warning";
  }

  return <Badge tone={tone}>{label}</Badge>;
}

export const Alert = ({ children, tone = "danger" }) =>
  children ? (
    <p
      role="alert"
      className={`rounded-lg border px-3 py-2 text-[13px] ${
        tone === "danger"
          ? "border-red-100 bg-red-50 text-danger"
          : "border-emerald-100 bg-emerald-50 text-success"
      }`}
    >
      {children}
    </p>
  ) : null;

export const Loader = () => (
  <div className="flex items-center justify-center py-12 text-sm text-muted">Loading…</div>
);

export function EmptyState({ children = "Nothing here yet." }) {
  return <p className="px-4 py-8 text-center text-[13px] text-muted">{children}</p>;
}

export function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-line bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <FiX size={18} />
          </IconButton>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-3 border-t border-line px-4 py-3 text-[13px] text-muted">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </Button>
      <span>
        {page} of {pages}
      </span>
      <Button variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}
