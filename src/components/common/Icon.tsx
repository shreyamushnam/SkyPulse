import React from "react";
import type { IconName } from "../../types/customer";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name?: IconName;
  size?: number;
}

export function Icon({ name = "arrow", size = 24, ...rest }: IconProps) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
    diagonal: <path d="M5 19 19 5M6 5h13v13" />,
    play: <path d="m9 5 11 7-11 7z" />,
    pause: (
      <>
        <path d="M9 5v14M15 5v14" />
      </>
    ),
    camera: (
      <>
        <path d="M3 7h4l2-3h6l2 3h4v14H3z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 2 2.8 6.2L21 11l-6.2 2.8L12 20l-2.8-6.2L3 11l6.2-2.8zM21 2v5M18.5 4.5h5M4 19v4M2 21h4" />
      </>
    ),
    screen: (
      <>
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4M5 7h2m2 0h2m2 0h2m2 0h2M5 11h14" />
      </>
    ),
    shield: (
      <>
        <path d="M12 2c3 3 6 3 9 3 0 9-3 14-9 17C6 19 3 14 3 5c3 0 6 0 9-3Z" />
        <path d="m7.5 11.5 3 3 6-7" />
      </>
    ),
    sliders: (
      <>
        <path d="M5 2v5m0 6v9M12 2v11m0 6v3M19 2v2m0 6v12" />
        <circle cx="5" cy="10" r="3" />
        <circle cx="12" cy="16" r="3" />
        <circle cx="19" cy="7" r="3" />
      </>
    ),
    bolt: <path d="m14 1-10 13h7l-1 9 10-13h-7z" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    phone: (
      <path d="m7 2 3 5-3 3c2 4 3 5 7 7l3-3 5 3c0 4-2 5-4 5C10 22 2 14 2 6c0-2 1-4 5-4Z" />
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
      </>
    ),
    youtube: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="m10 9 5 3-5 3z" fill="currentColor" />
      </>
    ),
    linkedin: <path d="M4 9v12M4 4v.1M10 21V9m0 5c0-6 10-6 10 0v7" />,
    x: <path d="M3 3h4l14 18h-4zM21 3 3 21" />,
    copy: (
      <>
        <rect x="8" y="8" width="13" height="13" rx="2" />
        <path d="M16 8V3H3v13h5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M8 2v4M16 2v4M3 10h18" />
      </>
    ),
    mapPin: (
      <>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    printer: (
      <>
        <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <rect x="6" y="14" width="12" height="7" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    trash: (
      <>
        <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M9 7V4h6v3" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    filter: <path d="M3 5h18l-7 8v5l-4 2v-7L3 5z" />,
    refresh: (
      <>
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <path d="M21 3v6h-6" />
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
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}
