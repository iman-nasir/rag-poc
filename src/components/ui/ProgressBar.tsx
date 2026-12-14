import React from 'react';

export interface ProgressBarProps {
  value: number;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ value, className = '' }) => (
  <div
    className={`w-full rounded-full bg-surface-strong h-1.5 overflow-hidden ${className}`}
    role="progressbar"
    aria-valuenow={Math.round(value * 100)}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div className="bg-accent h-1.5 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} />
  </div>
);
