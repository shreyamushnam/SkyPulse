import type { SVGProps } from "react";

export type IconName =
  | "arrow"
  | "diagonal"
  | "dashboard"
  | "calendar"
  | "users"
  | "pilot"
  | "package"
  | "wallet"
  | "chart"
  | "settings"
  | "search"
  | "plus"
  | "close"
  | "menu"
  | "check"
  | "shield"
  | "drone"
  | "mapPin"
  | "clock"
  | "star"
  | "phone"
  | "mail"
  | "download"
  | "logout"
  | "eye"
  | "eyeOff"
  | "wind"
  | "bolt"
  | "briefcase"
  | "clipboard"
  | "sliders"
  | "edit"
  | "trash"
  | "sparkles"
  | "bell"
  | "refresh";

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18, ...rest }: IconProps) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
    diagonal: <path d="M5 19 19 5M6 5h13v13" />,
    dashboard: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="5" rx="2" />
        <rect x="13" y="10" width="8" height="11" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M17 14.5c2.4 0 4.5 1.5 4.5 4.5" />
      </>
    ),
    pilot: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
        <path d="m12 2 1.2 2M18 8h2M4 8h2" />
      </>
    ),
    package: (
      <>
        <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" />
        <path d="M3 7l9 5 9-5M12 12v10" />
      </>
    ),
    wallet: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2.5" />
        <path d="M16 12h6M2 10h20" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h16" />
        <path d="m7 14 4-4 3 2.5L19 7" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    check: <path d="m5 12 4 4L19 6" />,
    shield: (
      <>
        <path d="M12 2c3 3 6 3 9 3 0 9-3 14-9 17C6 19 3 14 3 5c3 0 6 0 9-3Z" />
        <path d="m8 11.5 3 3 5.5-6.5" />
      </>
    ),
    drone: (
      <>
        <circle cx="5" cy="5" r="2.5" />
        <circle cx="19" cy="5" r="2.5" />
        <circle cx="5" cy="19" r="2.5" />
        <circle cx="19" cy="19" r="2.5" />
        <path d="m7 7 3 3m7-3-3 3m-7 7 3-3m7 3-3-3" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" />
      </>
    ),
    mapPin: (
      <>
        <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    star: (
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    ),
    phone: (
      <path d="m7 2 3 5-3 3c2 4 3 5 7 7l3-3 5 3c0 4-2 5-4 5C10 22 2 14 2 6c0-2 1-4 5-4Z" />
    ),
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m0 0-4-4m4 4 4-4" />
        <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5M21 12H9" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="M17.9 17.9A10.6 10.6 0 0 1 12 19c-6.2 0-10-7-10-7a18 18 0 0 1 5.1-5.8M9.9 5.2A10.4 10.4 0 0 1 12 5c6.2 0 10 7 10 7a18 18 0 0 1-2.8 3.8" />
        <path d="m2 2 20 20" />
      </>
    ),
    wind: (
      <>
        <path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8a2 2 0 1 1-2 2" />
      </>
    ),
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7z" />,
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
      </>
    ),
    clipboard: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1H9V4ZM9 10h6M9 14h6" />
      </>
    ),
    sliders: (
      <>
        <path d="M5 3v4m0 6v8M12 3v10m0 6v2M19 3v2m0 6v10" />
        <circle cx="5" cy="10" r="2.5" />
        <circle cx="12" cy="16" r="2.5" />
        <circle cx="19" cy="8" r="2.5" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="m16.5 3.5 4 4L7 21H3v-4L16.5 3.5Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 2 2.4 5.6L20 10l-5.6 2.4L12 18l-2.4-5.6L4 10l5.6-2.4Z" />
        <path d="M19 16v4M17 18h4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Z" />
        <path d="M13.7 21a2 2 0 0 1-3.4 0" />
      </>
    ),
    refresh: (
      <>
        <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
        <path d="M21 3v5h-5" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
