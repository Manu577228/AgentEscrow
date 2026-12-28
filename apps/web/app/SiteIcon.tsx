/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║   ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗                         ║
 *  ║   ████╗ ████║██╔══██╗████╗  ██║██║   ██║                         ║
 *  ║   ██╔████╔██║███████║██╔██╗ ██║██║   ██║                         ║
 *  ║   ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║                         ║
 *  ║   ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝                         ║
 *  ║   ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝                          ║
 *  ║                                                                  ║
 *  ║                    PERSONAL PORTFOLIO                            ║
 *  ║                    Designed & Developed                          ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR    : Manu Bharadwaj                                      ║
 *  ║  GITHUB    : https://github.com/Manu577228                       ║
 *  ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj        ║
 *  ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/        ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import type { ReactNode } from "react";

export type IconName =
  | "mark"
  | "external"
  | "arrow"
  | "left"
  | "right"
  | "up"
  | "play"
  | "pause"
  | "hash"
  | "lock"
  | "proof"
  | "release"
  | "network"
  | "code"
  | "activity"
  | "check"
  | "clock"
  | "copy"
  | "refresh"
  | "terminal"
  | "cpu"
  | "bytes"
  | "wallet"
  | "layers"
  | "github"
  | "desktop"
  | "mobile"
  | "compare"
  | "close"
  | "download"
  | "info"
  | "fracture"
  | "eye"
  | "eye-off"
  | "scan";

const shapes: Record<IconName, ReactNode> = {
  mark: (
    <>
      <path d="M12 2.5 21 7.7v8.6l-9 5.2-9-5.2V7.7Z" />
      <path d="m3 7.7 9 5.2 9-5.2M12 12.9v8.6M7.5 10.3l9-5.2M7.5 19l9-5.2" />
    </>
  ),
  external: (
    <>
      <path d="M7 17 17 7M8 7h9v9" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </>
  ),
  left: <path d="m14 6-6 6 6 6" />,
  right: <path d="m10 6 6 6-6 6" />,
  up: <path d="M12 20V4m-6 6 6-6 6 6" />,
  play: <path d="m8 5 11 7-11 7Z" />,
  pause: (
    <>
      <path d="M9 5v14M15 5v14" strokeWidth="2.4" />
    </>
  ),
  hash: (
    <>
      <path d="M9 3 6 21M18 3l-3 18M4 8h16M3 16h16" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
    </>
  ),
  proof: (
    <>
      <path d="m12 2 8 5v10l-8 5-8-5V7Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  release: (
    <>
      <path d="M3 7h11m-4-4 4 4-4 4M21 17H10m4-4-4 4 4 4" />
      <path d="M4 14v4m16-12v4" />
    </>
  ),
  network: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <circle cx="5" cy="18" r="2.5" />
      <circle cx="19" cy="18" r="2.5" />
      <path d="m10.7 7.3-4.4 8.4m7-8.4 4.4 8.4M7.5 18h9" />
    </>
  ),
  code: (
    <>
      <path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16" />
    </>
  ),
  activity: <path d="M2 12h5l3-8 4 16 3-8h5" />,
  check: <path d="m5 12 4 4L19 6" />,
  eye: (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  "eye-off": (
    <>
      <path d="m3 3 18 18M9.7 5.8A11 11 0 0 1 12 5.5C18.5 5.5 22 12 22 12a15 15 0 0 1-3.3 3.8M6.1 7.3A17 17 0 0 0 2 12s3.5 6.5 10 6.5a11 11 0 0 0 3.1-.4" />
    </>
  ),
  scan: (
    <>
      <path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m13-5v4a1 1 0 0 1-1 1h-4" />
      <path d="M8 14V8a1 1 0 0 1 2 0v4-6a1 1 0 0 1 2 0v6-5a1 1 0 0 1 2 0v5-3a1 1 0 0 1 2 0v6l-2 4h-4l-4-5a1 1 0 0 1 2-1l1 1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3m6 0h4" />
    </>
  ),
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" />
    </>
  ),
  bytes: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  wallet: (
    <>
      <path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h15v10H6a3 3 0 0 1-3-3V7" />
      <path d="M21 13h-6a2 2 0 1 0 0 4h6" />
      <path d="M15 15h.1" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  github: (
    <>
      <path d="M8 20c-4 1.2-4-2-6-2.5M16 22v-3.9a3.3 3.3 0 0 0-.9-2.6c3-.4 6.2-1.5 6.2-6.8A5.2 5.2 0 0 0 20 5c.1-.4.6-1.8-.2-3.7 0 0-1.2-.4-3.8 1.4a13.4 13.4 0 0 0-8 0C5.4.9 4.2 1.3 4.2 1.3 3.4 3.2 3.9 4.6 4 5a5.2 5.2 0 0 0-1.3 3.7c0 5.3 3.2 6.4 6.2 6.8a3.3 3.3 0 0 0-.9 2.6V22" />
    </>
  ),
  desktop: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </>
  ),
  mobile: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
      <path d="M10 5h4m-3 13.5h2" />
    </>
  ),
  compare: (
    <>
      <path d="M3 6h14m-4-4 4 4-4 4M21 18H7m4-4-4 4 4 4" />
      <path d="M3 12h4m10 0h4" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  download: (
    <>
      <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5m0-8h.1" />
    </>
  ),
  fracture: (
    <>
      <path d="M8 3H3v5m13-5h5v5m0 8v5h-5M8 21H3v-5m10-12-4 8h6l-4 8" />
    </>
  ),
};

export default function SiteIcon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`site-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
