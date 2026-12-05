import { useEffect, type ReactNode } from "react";
import { useSkyPulse } from "../../context/SkyPulseContext";
import { Icon, type IconName } from "./Icons";

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  let tone = "neutral";
  if (
    [
      "completed",
      "paid",
      "verified",
      "online",
      "green zone",
      "accepted",
      "active",
      "vip",
    ].includes(normalized)
  ) {
    tone = "lime";
  } else if (
    ["in progress", "in flight", "on mission", "assigned", "pre-flight", "en route", "footage uploaded"].includes(
      normalized
    )
  ) {
    tone = "cerulean";
  } else if (["confirmed", "partial", "yellow zone (atc cleared)", "event temporary permit"].includes(normalized)) {
    tone = "powder";
  } else if (["pending", "pending review", "requested"].includes(normalized)) {
    tone = "amber";
  } else if (["cancelled", "refunded", "suspended", "declined", "offline"].includes(normalized)) {
    tone = "danger";
  }

  return (
    <span className={`sp-badge sp-badge-${tone}`}>
      <span className="sp-badge-dot" />
      {status}
    </span>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: IconName;
  accent?: "denim" | "cerulean" | "lime" | "powder";
}

export function StatCard({ label, value, hint, icon, accent = "denim" }: StatCardProps) {
  return (
    <div className={`sp-stat-card sp-stat-${accent}`}>
      <div className="sp-stat-head">
        <span className="sp-stat-label">{label}</span>
        <span className="sp-stat-icon">
          <Icon name={icon} size={18} />
        </span>
      </div>
      <div className="sp-stat-value">{value}</div>
      {hint && <div className="sp-stat-hint">{hint}</div>}
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  width?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Modal({ open, onClose, title, eyebrow, width = "md", children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sp-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`sp-modal sp-modal-${width}`}>
        <div className="sp-modal-head">
          <div>
            {eyebrow && <span className="sp-pill">{eyebrow}</span>}
            <h3>{title}</h3>
          </div>
          <button type="button" className="sp-icon-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="sp-modal-body">{children}</div>
      </div>
    </div>
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

export function Drawer({ open, onClose, title, eyebrow, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sp-overlay sp-overlay-drawer"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="sp-drawer">
        <div className="sp-modal-head">
          <div>
            {eyebrow && <span className="sp-pill">{eyebrow}</span>}
            <h3>{title}</h3>
          </div>
          <button type="button" className="sp-icon-btn" onClick={onClose} aria-label="Close panel">
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="sp-drawer-body">{children}</div>
      </aside>
    </div>
  );
}

export function EmptyState({
  icon = "search",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="sp-empty">
      <div className="sp-empty-icon">
        <Icon name={icon} size={24} />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useSkyPulse();
  if (!toasts.length) return null;

  return (
    <div className="sp-toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`sp-toast sp-toast-${toast.tone || "success"}`}>
          <div className="sp-toast-copy">
            <strong>{toast.title}</strong>
            {toast.detail && <span>{toast.detail}</span>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export function SvgTrendChart({ data, height = 200 }: { data: ChartPoint[]; height?: number }) {
  const width = 620;
  const padX = 34;
  const padY = 22;
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  const coords = data.map((d, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(data.length - 1, 1);
    const y = height - padY - (d.value / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1]?.x.toFixed(1) ?? padX},${
    height - padY
  } L${coords[0]?.x.toFixed(1) ?? padX},${height - padY} Z`;

  return (
    <div className="sp-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="sp-svg-chart" role="img" aria-label="Revenue trend chart">
        <defs>
          <linearGradient id="spAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B4E9B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6299D1" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((step) => {
          const y = height - padY - step * (height - padY * 2);
          return (
            <line
              key={step}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#14223d14"
              strokeDasharray="4 4"
            />
          );
        })}
        {coords.length > 1 && <path d={areaPath} fill="url(#spAreaGrad)" />}
        {coords.length > 1 && (
          <path d={linePath} fill="none" stroke="#3B4E9B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {coords.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="5" fill="#D0D774" stroke="#14223D" strokeWidth="2" />
            <text x={p.x} y={height - 4} textAnchor="middle" fontSize="11" fill="#14223D99">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
