import React from 'react';

export type BadgeTone = 'neutral' | 'success' | 'warn' | 'danger' | 'info';

export interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', children }) => (
  <span
    className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold border ${
      tone === 'success'
        ? 'text-success border-success/40 bg-success-bg'
        : tone === 'warn'
        ? 'text-warn border-warn/40 bg-warn-bg'
        : tone === 'danger'
        ? 'text-danger border-danger/40 bg-danger-bg'
        : tone === 'info'
        ? 'text-info border-info/40 bg-info-bg'
        : 'text-ink-secondary border-line bg-surface-subtle'
    }`}
  >
    {children}
  </span>
);
