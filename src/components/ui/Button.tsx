import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', ...rest }) => {
  const base =
    'inline-flex items-center justify-center gap-1.5 transition cursor-pointer font-semibold text-xs px-3 py-1.5 rounded-[8px] disabled:opacity-50 disabled:cursor-not-allowed';
  const variantClass =
    variant === 'primary'
      ? 'bg-accent text-ink-inverse hover:bg-accent-hover'
      : variant === 'secondary'
      ? 'border border-line text-ink hover:bg-surface-subtle'
      : 'text-accent hover:bg-accent-subtle';

  return <button className={`${base} ${variantClass} ${className}`} {...rest} />;
};
