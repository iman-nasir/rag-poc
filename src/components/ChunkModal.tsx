import React from 'react';
import { X, FileText, Bookmark, Hash, ExternalLink } from 'lucide-react';
import { Modal } from './ui/Modal';
import type { ChunkRecord } from '../types/corpus';

export interface ChunkModalProps {
  chunk: ChunkRecord | null;
  score?: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenInPDFViewer?: (docId: string, page: number, chunkId: string) => void;
}

export const ChunkModal: React.FC<ChunkModalProps> = ({
  chunk,
  score,
  isOpen,
  onClose,
  onOpenInPDFViewer,
}) => {
  if (!isOpen || !chunk) return null;

  return (
    <Modal onClose={onClose} label={`${chunk.docId} — chunk details`} className="w-full max-w-2xl flex flex-col max-h-[85vh]">
      {/* Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-surface-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-[10px] bg-accent-subtle border border-line-strong/80 text-accent">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-accent bg-surface-subtle px-2 py-0.5 rounded border border-line">
                  {chunk.docId}
                </span>
                <span className="text-xs text-ink-muted">Page {chunk.page}</span>
                {score !== undefined && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-success-bg/60 text-success border border-success/40 font-semibold">
                    Similarity: {(score * 100).toFixed(1)}%
                  </span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-ink truncate max-w-md mt-0.5">
                {chunk.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-ink-muted hover:text-ink-inverse rounded-[8px] hover:bg-surface-subtle transition"
            title="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Metadata Strip */}
        <div className="px-5 py-2.5 bg-surface-subtle border-b border-line/60 flex flex-wrap items-center gap-4 text-xs text-ink-muted font-mono">
          <div className="flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-ink-muted" />
            <span>Chunk ID:</span>
            <span className="text-ink">{chunk.id}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5 text-ink-muted" />
            <span>Source:</span>
            <span className="text-ink">{chunk.source}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Status:</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-bold ${
                chunk.status === 'current'
                  ? 'bg-success-bg text-success border border-success/40'
                  : 'bg-warn-bg text-warn border border-warn/40'
              }`}
            >
              {chunk.status}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Chars:</span>
            <span className="text-ink">{chunk.text.length}</span>
          </div>
        </div>

        {/* Chunk Content Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-ink-muted tracking-wider block mb-1.5">
              Exact In-Memory Chunk Text
            </span>
            <div className="p-4 rounded-[10px] bg-surface-subtle border border-line font-mono text-xs text-ink leading-relaxed whitespace-pre-wrap select-text">
              {chunk.text}
            </div>
          </div>

          {chunk.vector && (
            <div>
              <span className="text-[10px] uppercase font-bold text-ink-muted tracking-wider block mb-1.5">
                MiniLM Vector Sample (First 8 of {chunk.vector.length} dimensions)
              </span>
              <div className="p-2.5 rounded-[8px] bg-surface-subtle border border-line/80 font-mono text-[11px] text-ink-muted">
                [
                {Array.from(chunk.vector.slice(0, 8))
                  .map((n) => n.toFixed(4))
                  .join(', ')}
                , ... ]
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-line bg-surface-subtle/60 flex justify-between items-center text-xs text-ink-muted">
          {onOpenInPDFViewer ? (
            <button
              onClick={() => {
                onOpenInPDFViewer(chunk.docId, chunk.page, chunk.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-accent hover:bg-accent text-white font-semibold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View in PDF Document Viewer (Page {chunk.page})</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          ) : (
            <span>Grounded retrieval citation preview</span>
          )}
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-[8px] bg-surface-subtle hover:bg-surface-subtle text-ink font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
    </Modal>
  );
};
