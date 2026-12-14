import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...rest }) => (
  <label className="flex flex-col gap-1 text-[11px] font-semibold text-ink-secondary">
    {label && <span>{label}</span>}
    <input
      className={`rounded-[8px] border border-line-strong bg-surface px-2.5 py-1.5 text-[12px] text-ink placeholder-ink-muted outline-none transition ${className}`}
      {...rest}
    />
  </label>
);
