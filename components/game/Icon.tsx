'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

export type IconName =
  | 'island'
  | 'paw'
  | 'compass'
  | 'book'
  | 'trophy'
  | 'settings'
  | 'droplet'
  | 'flame'
  | 'spark'
  | 'check'
  | 'lock'
  | 'brush'
  | 'close'
  | 'plus'
  | 'chevron';

const GLYPHS: Record<IconName, ReactNode> = {
  island: (
    <>
      <path d="M2.8 15.6c0 2.6 4.1 4.7 9.2 4.7s9.2-2.1 9.2-4.7" />
      <path d="M4.6 15.2c3.4 1.2 12.4 1.2 14.8 0" />
      <path d="M12 15.2V7.6" />
      <path d="M12 8.6C10 7.1 7.6 6.9 5.9 8.1M12 8.6c2-1.5 4.4-1.7 6.1-.5M12 8.6c-.4-2.2-1.5-3.7-2.9-4.6" />
    </>
  ),
  paw: (
    <>
      <ellipse cx="6.9" cy="9.1" rx="1.8" ry="2" />
      <ellipse cx="11.2" cy="6.9" rx="1.8" ry="2" />
      <ellipse cx="15.6" cy="7.7" rx="1.8" ry="2" />
      <ellipse cx="18.9" cy="11.4" rx="1.6" ry="1.9" />
      <path d="M12 12.2c2.7 0 5 2 5 4.3 0 1.8-1.5 2.7-3.2 2.5-1.2-.2-2.4-.2-3.6 0-1.7.2-3.2-.7-3.2-2.5 0-2.3 2.3-4.3 5-4.3z" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9z" />
    </>
  ),
  book: (
    <>
      <path d="M5 5.4A1.6 1.6 0 0 1 6.6 3.8h11.2a1 1 0 0 1 1 1v14.4a1 1 0 0 1-1 1H6.6A1.6 1.6 0 0 1 5 18.6z" />
      <path d="M5 16.1h13.8" />
      <path d="M9.2 7.6h5.6" />
    </>
  ),
  trophy: (
    <>
      <path d="M8.2 4h7.6v5a3.8 3.8 0 0 1-7.6 0z" />
      <path d="M8.2 5.6H5.7a2.6 2.6 0 0 0 2.5 4.6M15.8 5.6h2.5a2.6 2.6 0 0 1-2.5 4.6" />
      <path d="M12 12.8v3.6" />
      <path d="M8.6 20.2h6.8l-.7-3.8h-5.4z" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7.5h6M14.4 7.5H20M4 16.5h9.6M18 16.5h2" />
      <circle cx="12.2" cy="7.5" r="2.2" />
      <circle cx="15.8" cy="16.5" r="2.2" />
    </>
  ),
  droplet: <path d="M12 3.4c3.5 4.1 5.9 7 5.9 9.6a5.9 5.9 0 0 1-11.8 0c0-2.6 2.4-5.5 5.9-9.6z" />,
  flame: (
    <path d="M12 3.2c2.9 3.4 5.6 5.6 5.6 9.2a5.6 5.6 0 0 1-11.2 0c0-2.1 1-3.6 2.3-4.9.3 1.5.9 2.5 2 3.2.5-2.8.8-4.9 1.3-7.5z" />
  ),
  spark: (
    <path d="M12 3.2l1.9 5.6 5.6 1.9-5.6 1.9L12 18.2l-1.9-5.6L4.5 10.7l5.6-1.9z" />
  ),
  check: <path d="M4.8 12.6l4.6 4.6L19.2 7.4" />,
  lock: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="9.6" rx="2.6" />
      <path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4" />
    </>
  ),
  brush: (
    <>
      <path d="M14.6 4.2l5.2 5.2-8.2 8.2-5.3 1.2 1.2-5.3z" />
      <path d="M12.4 6.4l5.2 5.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="M9 6l6 6-6 6" />,
};

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 1.7,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={clsx('ds-icon', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      {GLYPHS[name]}
    </svg>
  );
}
