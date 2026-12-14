import React from 'react';

export interface TabsProps {
  tabs: { id: string; label: React.ReactNode }[];
  activeId: string;
  onChange: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeId, onChange }) => (
  <div className="inline-flex items-center gap-1 bg-surface-subtle p-1 rounded-[8px] border border-line">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold transition cursor-pointer ${
          activeId === tab.id
            ? 'bg-surface text-ink shadow-sm'
            : 'text-ink-secondary hover:text-ink'
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);
