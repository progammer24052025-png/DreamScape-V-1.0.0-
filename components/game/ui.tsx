'use client';

import clsx from 'clsx';
import { useEffect } from 'react';

export function Panel({
  children,
  className,
  tight,
}: {
  children: React.ReactNode;
  className?: string;
  tight?: boolean;
}) {
  return (
    <div className={clsx('ds-panel', tight && 'ds-panel-tight', 'p-4', className)}>{children}</div>
  );
}

export function Bar({
  value,
  max = 100,
  className,
  color = 'linear-gradient(90deg,#8e7cff,#7fe7ff)',
}: {
  value: number;
  max?: number;
  className?: string;
  color?: string;
}) {
  const percent = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div
      className={clsx('ds-bar', className)}
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="ds-bar-fill" style={{ width: `${percent}%`, background: color }} />
    </div>
  );
}

export function SectionHeader({
  emoji,
  title,
  subtitle,
  action,
}: {
  emoji?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold tracking-tight text-white">
          {emoji ? <span aria-hidden>{emoji}</span> : null}
          {title}
        </h2>
        {subtitle ? <p className="ds-subtitle mt-0.5">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  children,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  label: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="ds-sheet-backdrop" onClick={onClose} role="presentation">
      <div
        className="ds-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function Stat({
  label,
  value,
  emoji,
}: {
  label: string;
  value: string | number;
  emoji?: string;
}) {
  return (
    <div className="ds-panel ds-panel-tight flex flex-col items-center gap-0.5 px-2 py-2.5">
      {emoji ? (
        <span className="text-base" aria-hidden>
          {emoji}
        </span>
      ) : null}
      <span className="text-[15px] font-extrabold text-white">{value}</span>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
        {label}
      </span>
    </div>
  );
}
