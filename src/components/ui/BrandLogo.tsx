import logoMark from "../../../assets/logo-mark.png";
import logoWordmark from "../../../assets/logo-wordmark.png";

interface BrandLogoProps {
  light?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

export function BrandLogo({ light = false, compact = false, onClick }: BrandLogoProps) {
  const color = light ? "#EDEEE8" : "#14223D";
  return (
    <button
      type="button"
      className="sp-portal-brand"
      onClick={onClick}
      style={{ color }}
      aria-label="Sky Pulse"
    >
      <span
        className="sp-portal-brand-mark"
        style={{
          backgroundColor: "currentColor",
          maskImage: `url(${logoMark})`,
          WebkitMaskImage: `url(${logoMark})`,
        }}
      />
      {!compact && (
        <span
          className="sp-portal-brand-word"
          style={{
            backgroundColor: "currentColor",
            maskImage: `url(${logoWordmark})`,
            WebkitMaskImage: `url(${logoWordmark})`,
          }}
        />
      )}
    </button>
  );
}
