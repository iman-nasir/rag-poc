import React, { useState } from 'react';
import {
  CheckCircle,
  ShieldAlert,
  Search,
  Sparkles,
  ChevronDown,
  Info,
} from 'lucide-react';
import { evaluationQueries, EvaluationQuery } from '../data/evaluationQueries';

export interface EvaluationQueryBarProps {
  selectedQueryId: string | null;
  onSelectQuery: (query: EvaluationQuery, autoRun?: boolean) => void;
}

export const EvaluationQueryBar: React.FC<EvaluationQueryBarProps> = ({
  selectedQueryId,
  onSelectQuery,
}) => {
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const selectedQuery =
    evaluationQueries.find((q) => q.id === selectedQueryId) || null;

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const queryId = e.target.value;
    if (!queryId) return;
    const found = evaluationQueries.find((q) => q.id === queryId);
    if (found) {
      setShowDetails(true);
      onSelectQuery(found, true);
    }
  };

  return (
    <div className="bg-surface rounded-[12px] border border-line p-2 sm:px-3 sm:py-2 shadow-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        {/* Left: Label & Dropdown */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span className="hidden md:inline">Evaluation Benchmark:</span>
            <span className="md:hidden">Benchmark:</span>
          </div>

          {/* Compact Dropdown Select */}
          <div className="relative flex-1 min-w-0 max-w-xl">
            <select
              value={selectedQueryId || ''}
              onChange={handleSelectChange}
              aria-label="Select a benchmark test case"
              className="w-full bg-surface-subtle border border-line-strong hover:border-line-strong focus:border-accent rounded-[8px] px-2.5 py-1.5 text-xs text-ink focus:outline-none transition appearance-none cursor-pointer pr-8 font-medium truncate"
            >
              <option value="" disabled>
                Select a benchmark test case ({evaluationQueries.length} available)...
              </option>
              <optgroup label="── Answerable Operational Queries (10) ──">
                {evaluationQueries
                  .filter((q) => q.type === 'answerable')
                  .map((q) => (
                    <option key={q.id} value={q.id}>
                      [{q.id}] {q.title}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="── Guardrail & Negative Queries (5) ──">
                {evaluationQueries
                  .filter((q) => q.type === 'negative')
                  .map((q) => (
                    <option key={q.id} value={q.id}>
                      [{q.id}] {q.title} (Guardrail)
                    </option>
                  ))}
              </optgroup>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Right: Quick Type Filter Pills & Details Toggle */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {selectedQuery && (
            <button
              onClick={() => setShowDetails(!showDetails)}
              className={`text-xs px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1 transition cursor-pointer ${
                showDetails
                  ? 'bg-surface-subtle text-accent border-accent/50'
                  : 'bg-surface text-ink-muted hover:text-ink border-line'
              }`}
              title="Toggle target citations and prompt details"
            >
              <Info className="w-3 h-3" />
              <span>{showDetails ? 'Hide Details' : 'Details'}</span>
            </button>
          )}

          {selectedQuery && (
            <button
              onClick={() => onSelectQuery(selectedQuery, true)}
              className="text-xs bg-accent hover:bg-accent-hover text-ink-inverse px-2.5 py-1 rounded-[8px] font-semibold transition flex items-center gap-1 cursor-pointer"
              title="Run this benchmark query again"
            >
              <Search className="w-3 h-3" />
              <span>Run</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Inspection Details for selected query */}
      {showDetails && selectedQuery && (
        <div className="mt-2 pt-2 border-t border-line bg-surface-subtle -mx-2 -mb-2 p-3 rounded-b-xl text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-accent">
                {selectedQuery.id}
              </span>
              <span className="text-ink font-semibold">{selectedQuery.title}</span>
              {selectedQuery.category && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-subtle text-ink-muted border border-line">
                  {selectedQuery.category}
                </span>
              )}
            </div>

            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border flex items-center gap-1 ${
                selectedQuery.type === 'answerable'
                  ? 'bg-success-bg text-success border-success/40'
                  : 'bg-warn-bg text-warn border-warn/40'
              }`}
            >
              {selectedQuery.type === 'answerable' ? (
                <>
                  <CheckCircle className="w-3 h-3" /> Answerable Query
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3 h-3" /> Anti-Hallucination Guardrail
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="bg-surface-subtle p-2 rounded-[8px] border border-line">
              <span className="text-[10px] uppercase font-bold text-ink-muted tracking-wider block mb-0.5">
                Full Query
              </span>
              <p className="text-ink italic font-medium">"{selectedQuery.query}"</p>
            </div>
            <div className="bg-surface-subtle p-2 rounded-[8px] border border-line">
              <span className="text-[10px] uppercase font-bold text-ink-muted tracking-wider block mb-0.5">
                Target Evidence Citation
              </span>
              <p className="text-ink-secondary font-mono text-[11px]">{selectedQuery.evidence}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
