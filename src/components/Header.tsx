import React from 'react';
import {
  Cpu,
  HardDrive,
  Download,
  CheckCircle,
  RefreshCw,
  Upload,
  MessageSquare,
  FileText,
  Terminal,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import type { GPUSupportResult } from '../engine/gpuCheck';
import type { VectorStoreStats } from '../engine/vectorStore';
import type { InitProgressReport } from '@mlc-ai/web-llm';

export type AppViewMode = 'chat' | 'documents' | 'devtools' | 'about';

export interface HeaderProps {
  currentView: AppViewMode;
  onViewChange: (view: AppViewMode) => void;
  gpuStatus: GPUSupportResult | null;
  checkingGPU: boolean;
  storeStats: VectorStoreStats;
  isCorpusLoading: boolean;
  corpusLoadStage: string;
  corpusProgress: { current: number; total: number };
  hasCachedCorpus: boolean;
  llmState: {
    isInitializing: boolean;
    isReady: boolean;
    error?: string;
    progressReport?: InitProgressReport;
    selectedModel: string;
  };
  onLoadCorpus: (forceRegenerate?: boolean) => void;
  onUploadCustomFile: (file: File) => void;
  onInitializeLLM: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  gpuStatus,
  checkingGPU,
  storeStats,
  isCorpusLoading,
  corpusLoadStage,
  corpusProgress,
  hasCachedCorpus,
  llmState,
  onLoadCorpus,
  onUploadCustomFile,
  onInitializeLLM,
  onOpenSettings,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCustomFile(file);
      e.target.value = '';
    }
  };

  return (
    <header className="border-b border-line bg-surface/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          {/* 1. Clean Title Branding without clutter text */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-accent text-ink-inverse flex items-center justify-center text-base font-black">
              N
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-ink leading-none">
                Northstar RAG
              </h1>
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-muted mt-1">
                AI Governance Assurance Demo
              </p>
            </div>
          </div>

          {/* 2. Primary Navigation Tabs (View Switcher: Governance first) */}
          <div className="flex items-center bg-surface-subtle p-1 rounded-[10px] border border-line shadow-inner self-start md:self-center overflow-x-auto max-w-full">
            <button
              onClick={() => onViewChange('about')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                currentView === 'about'
                  ? 'bg-surface text-ink shadow-sm underline decoration-accent decoration-2 underline-offset-4'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Governance</span>
            </button>

            <button
              onClick={() => onViewChange('chat')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                currentView === 'chat'
                  ? 'bg-surface text-ink shadow-sm underline decoration-accent decoration-2 underline-offset-4'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Chat</span>
            </button>

            <button
              onClick={() => onViewChange('documents')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                currentView === 'documents'
                  ? 'bg-surface text-ink shadow-sm underline decoration-accent decoration-2 underline-offset-4'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDFs</span>
            </button>

            <button
              onClick={() => onViewChange('devtools')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                currentView === 'devtools'
                  ? 'bg-surface text-ink shadow-sm underline decoration-accent decoration-2 underline-offset-4'
                  : 'text-ink-secondary hover:text-ink hover:bg-surface'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>DevTools</span>
            </button>
          </div>

          {/* 3. Essential Status & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Group: WebGPU and LLM side-by-side */}
            <div className="flex items-center bg-surface-subtle p-0.5 rounded-[8px] border border-line">
              {/* WebGPU Status Pill */}
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-medium transition ${
                  checkingGPU
                    ? 'text-ink-muted'
                    : gpuStatus?.supported
                    ? 'text-success bg-success-bg'
                    : 'text-warn bg-warn-bg'
                }`}
                title={
                  gpuStatus?.supported
                    ? `WebGPU Hardware Accelerated (${gpuStatus.adapterName || 'Active'})`
                    : `WebGPU Unavailable: ${gpuStatus?.reason || 'CPU Vector Mode'}`
                }
              >
                <Cpu className="w-3 h-3" />
                <span>
                  {checkingGPU
                    ? 'GPU...'
                    : gpuStatus?.supported
                    ? 'WebGPU Active'
                    : 'CPU Mode'}
                </span>
              </div>

              {/* LLM Status / Warmup Trigger side-by-side */}
              {gpuStatus?.supported && (
                <button
                  onClick={onInitializeLLM}
                  disabled={llmState.isInitializing || llmState.isReady}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-medium transition cursor-pointer ${
                    llmState.isReady
                      ? 'text-success bg-success-bg'
                      : llmState.isInitializing
                      ? 'text-info bg-info-bg cursor-wait'
                      : 'text-ink-secondary hover:text-ink hover:bg-surface-subtle'
                  }`}
                  title="WebGPU Local LLM engine state"
                >
                  {llmState.isReady ? (
                    <CheckCircle className="w-3 h-3 text-success" />
                  ) : llmState.isInitializing ? (
                    <RefreshCw className="w-3 h-3 text-info animate-spin" />
                  ) : (
                    <HardDrive className="w-3 h-3 text-ink-muted" />
                  )}
                  <span>
                    {llmState.isReady
                      ? 'LLM Ready'
                      : llmState.isInitializing
                      ? 'Loading LLM...'
                      : 'Warmup LLM'}
                  </span>
                </button>
              )}
            </div>

            {/* Settings & Model Swap Button */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1 px-2.5 py-1 rounded-[8px] border border-line text-ink hover:bg-surface-subtle text-[11px] font-medium transition cursor-pointer"
              title="Configure LLM model, embedding model, and chunk parameters"
            >
              <Sliders className="w-3 h-3 text-accent" />
              <span>Settings</span>
            </button>

            {/* Load / Cache Action Button */}
            {storeStats.chunkCount === 0 ? (
              hasCachedCorpus ? (
                <div className="flex items-center rounded-[8px] border border-line bg-surface-subtle p-0.5 shadow">
                  <button
                    onClick={() => onLoadCorpus(false)}
                    disabled={isCorpusLoading}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold text-ink-inverse bg-accent hover:bg-accent-hover transition cursor-pointer"
                    title="Instantly restore indexed embeddings from browser cache"
                  >
                    <Download className="w-3 h-3" />
                    <span>Load Cache</span>
                  </button>
                  <button
                    onClick={() => onLoadCorpus(true)}
                    disabled={isCorpusLoading}
                    className="flex items-center gap-1 px-2 py-1 rounded-[8px] text-[10px] font-medium text-ink hover:bg-surface transition cursor-pointer"
                    title="Re-extract and re-embed all 21 PDFs from scratch"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                    <span>Rebuild</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onLoadCorpus(false)}
                  disabled={isCorpusLoading}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-[8px] text-xs font-semibold transition cursor-pointer ${
                    isCorpusLoading
                      ? 'bg-surface-strong text-ink-muted cursor-wait'
                      : 'bg-accent text-ink-inverse hover:bg-accent-hover'
                  }`}
                >
                  <Download
                    className={`w-3.5 h-3.5 ${isCorpusLoading ? 'animate-bounce text-ink-muted' : 'text-ink-inverse'}`}
                  />
                  <span>{isCorpusLoading ? 'Indexing...' : 'Load Corpus'}</span>
                </button>
              )
            ) : (
              <button
                onClick={() => onLoadCorpus(true)}
                disabled={isCorpusLoading}
                className="flex items-center gap-1 px-2.5 py-1 rounded-[8px] border border-line text-ink hover:bg-surface-subtle text-[11px] font-medium transition cursor-pointer"
                title="Re-extract and re-embed all 21 PDFs from scratch"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isCorpusLoading ? 'animate-spin text-ink-muted' : 'text-ink-muted'}`}
                />
                <span>Rebuild</span>
              </button>
            )}

            {/* Custom PDF Upload */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="application/pdf"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1 rounded-[8px] border border-line text-ink hover:bg-surface-subtle transition cursor-pointer"
              title="Add custom PDF to store"
            >
              <Upload className="w-3.5 h-3.5 text-accent" />
            </button>
          </div>
        </div>

        {/* Real-time Ingestion Progress Bar */}
        {isCorpusLoading && (
          <div className="mt-2 pt-2 border-t border-line">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-ink-secondary font-medium flex items-center gap-1.5 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                {corpusLoadStage || 'Processing documents...'}
              </span>
              <span className="font-mono text-ink-muted text-xs shrink-0">
                {corpusProgress.total > 0
                  ? `${corpusProgress.current} / ${corpusProgress.total} (${Math.round(
                      (corpusProgress.current / corpusProgress.total) * 100
                    )}%)`
                  : 'Preparing...'}
              </span>
            </div>
            <div className="w-full bg-surface-strong rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-accent h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    corpusProgress.total > 0
                      ? Math.min(100, (corpusProgress.current / corpusProgress.total) * 100)
                      : 8
                  }%`,
                }}
              />
            </div>
          </div>
        )}

        {/* WebLLM Download Progress Bar */}
        {llmState.isInitializing && llmState.progressReport && (
          <div className="mt-2 pt-2 border-t border-line">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-ink-secondary font-medium flex items-center gap-1.5 truncate max-w-xl">
                <Download className="w-3 h-3 text-info" />
                {llmState.progressReport.text || 'Fetching model weights...'}
              </span>
              <span className="font-mono text-ink-muted text-xs shrink-0">
                {Math.round((llmState.progressReport.progress || 0) * 100)}%
              </span>
            </div>
            <div className="w-full bg-surface-strong rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-accent h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round((llmState.progressReport.progress || 0) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
