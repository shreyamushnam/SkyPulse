import { brandAssets } from "../../data/sampleData";

interface BrandProps {
  light?: boolean;
  onClick?: () => void;
}

export function Brand({ light = false, onClick }: BrandProps) {
  return (
    <button
      type="button"
      className="sp-brand"
      aria-label="Sky Pulse — back to home"
      onClick={onClick}
      style={{ color: light ? "var(--sp-eggshell)" : "var(--sp-denim)" }}
    >
      <span
        className="sp-brand-mark"
        style={{
          backgroundColor: "currentColor",
          maskImage: `url(${brandAssets.logoMark})`,
          WebkitMaskImage: `url(${brandAssets.logoMark})`,
        }}
      />
      <span
        className="sp-brand-word"
        style={{
          backgroundColor: "currentColor",
          maskImage: `url(${brandAssets.logoWordmark})`,
          WebkitMaskImage: `url(${brandAssets.logoWordmark})`,
        }}
      />
    </button>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="sp-pill">{children}</span>;
}
