import React from 'react';

export interface PanelProps {
  children: React.ReactNode;
  className?: string;
}

export const Panel: React.FC<PanelProps> = ({ children, className = '' }) => (
  <section
    className={`rounded-[12px] border border-line bg-surface shadow-card p-4 sm:p-5 ${className}`}
  >
    {children}
  </section>
);
