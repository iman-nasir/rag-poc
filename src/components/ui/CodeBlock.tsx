import React from 'react';

export interface CodeBlockProps {
  children: React.ReactNode;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ children, className = '' }) => (
  <pre
    className={`rounded-[8px] border border-line bg-surface-subtle p-3 overflow-x-auto font-mono text-[12px] leading-relaxed text-ink-secondary ${className}`}
  >
    {children}
  </pre>
);
