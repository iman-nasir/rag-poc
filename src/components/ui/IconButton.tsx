import React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ label, className = '', ...rest }) => (
  <button
    aria-label={label}
    className={`p-1 rounded-[8px] border border-line text-ink hover:bg-surface-subtle transition cursor-pointer ${className}`}
    {...rest}
  />
);
