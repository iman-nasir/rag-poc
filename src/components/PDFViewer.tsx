import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Bookmark,
  Sparkles,
  Search,
  CheckCircle,
  Clock,
  Archive,
  Info,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import type { CorpusDocument, ChunkRecord } from '../types/corpus';

export interface PDFViewerProps {
  documents: CorpusDocument[];
  allChunks: ChunkRecord[];
  selectedDocId?: string;
  targetPage?: number;
  highlightChunkId?: string;
  onSelectDocument: (docId: string) => void;
  onAskAboutChunk?: (chunk: ChunkRecord) => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  documents,
  allChunks,
  selectedDocId,
  targetPage = 1,
  highlightChunkId,
  onSelectDocument,
  onAskAboutChunk,
}) => {
  const currentDoc = documents.find((d) => d.id === selectedDocId) || documents[0];

  const [currentPage, setCurrentPage] = useState<number>(targetPage);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [scale, setScale] = useState<number>(0.75);
  const [docSearchQuery, setDocSearchQuery] = useState<string>('');
  const [pdfLoading, setPdfLoading] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // UI Collapsible States
  const [isDocDropdownOpen, setIsDocDropdownOpen] = useState<boolean>(false);
  const [isChunksPanelOpen, setIsChunksPanelOpen] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDocDropdownOpen(false);
      }
    }
    if (isDocDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDocDropdownOpen]);

  // Sync targetPage if passed externally
  useEffect(() => {
    if (targetPage && targetPage > 0) {
      setCurrentPage(targetPage);
    }
  }, [targetPage]);

  // If a chunk is highlighted externally, automatically ensure chunks panel is open
  useEffect(() => {
    if (highlightChunkId) {
      setIsChunksPanelOpen(true);
    }
  }, [highlightChunkId]);

  // Load PDF when document changes
  useEffect(() => {
    if (!currentDoc) return;

    let isCancelled = false;
    setPdfLoading(true);
    setPdfError(null);

    const pdfUrl = `${import.meta.env.BASE_URL}corpus/${currentDoc.filename}`;

    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl,
      useSystemFonts: true,
    });

    loadingTask.promise
      .then((loadedPdf) => {
        if (isCancelled) return;
        pdfDocRef.current = loadedPdf;
        setTotalPages(loadedPdf.numPages);
        setPdfLoading(false);
      })
      .catch((err) => {
        if (isCancelled) return;
        console.error('Failed to load PDF in viewer:', err);
        setPdfError(err instanceof Error ? err.message : String(err));
        setPdfLoading(false);
      });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [currentDoc?.filename]);

  // Render canvas when page or scale changes
  useEffect(() => {
    const pdfDoc = pdfDocRef.current;
    if (!pdfDoc || !canvasRef.current) return;

    let isCancelled = false;

    pdfDoc.getPage(currentPage).then((page) => {
      if (isCancelled) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const viewport = page.getViewport({ scale });
      const context = canvas.getContext('2d');
      if (!context) return;

      const outputScale = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * outputScale);
      canvas.height = Math.floor(viewport.height * outputScale);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      context.setTransform(outputScale, 0, 0, outputScale, 0, 0);

      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const renderContext = {
        canvasContext: context,
        viewport,
      };

      const task = page.render(renderContext);
      renderTaskRef.current = task;

      task.promise.catch((err) => {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('PDF render error:', err);
        }
      });
    });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [currentPage, scale, totalPages, pdfLoading]);

  // Chunks for the current document and current page
  const pageChunks = allChunks.filter(
    (c) => c.docId === currentDoc?.id && c.page === currentPage
  );

  // Filtered documents list for dropdown search
  const filteredDocuments = documents.filter((d) => {
    if (!docSearchQuery) return true;
    const q = docSearchQuery.toLowerCase();
    return (
      d.id.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q) ||
      d.filename.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-surface rounded-[12px] border border-line overflow-hidden relative">
      {/* 1. Global PDF Toolbar (Document Selector Dropdown + Controls) */}
      <div className="px-4 py-2.5 bg-surface-subtle border-b border-line flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Left: Document Selector Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDocDropdownOpen(!isDocDropdownOpen)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-[8px] bg-surface hover:bg-surface-subtle border border-line-strong text-xs font-medium text-ink transition cursor-pointer"
            title="Click to select another Northstar document"
          >
            <FileText className="w-4 h-4 text-accent shrink-0" />
            <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-accent-subtle text-accent border border-line-strong">
              {currentDoc?.id || 'Select'}
            </span>
            <span className="truncate max-w-[200px] sm:max-w-[340px] font-semibold text-ink">
              {currentDoc?.title || 'Choose Document'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-ink-muted transition-transform ${
                isDocDropdownOpen ? 'rotate-180 text-ink' : ''
              }`}
            />
          </button>

          {/* Dropdown Menu Modal */}
          {isDocDropdownOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-80 sm:w-96 bg-surface border border-line rounded-[12px] shadow-card overflow-hidden z-50 animate-scaleUp">
              <div className="p-3 border-b border-line bg-surface-subtle">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={docSearchQuery}
                    onChange={(e) => setDocSearchQuery(e.target.value)}
                    placeholder="Search 21 documents..."
                    className="w-full pl-8 pr-3 py-1.5 bg-surface-subtle border border-line-strong rounded-[8px] text-xs text-ink placeholder-ink-muted focus:outline-none focus:border-accent"
                    autoFocus
                  />
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto p-1.5 space-y-1">
                {filteredDocuments.map((doc) => {
                  const isSelected = doc.id === currentDoc?.id;
                  const docChunksCount = allChunks.filter((c) => c.docId === doc.id).length;

                  return (
                    <button
                      key={doc.id}
                      onClick={() => {
                        onSelectDocument(doc.id);
                        setCurrentPage(1);
                        setIsDocDropdownOpen(false);
                      }}
                      className={`w-full text-left p-2 rounded-[8px] transition flex flex-col gap-0.5 cursor-pointer border ${
                        isSelected
                          ? 'bg-accent-subtle border-line-strong text-ink shadow-sm'
                          : 'bg-transparent border-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-accent text-ink-inverse'
                              : 'bg-surface-subtle text-accent border border-line-strong'
                          }`}
                        >
                          {doc.id}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {doc.status === 'current' && (
                            <span className="flex items-center gap-1 text-[10px] text-success font-semibold bg-success-bg px-1.5 py-0.2 rounded border border-success/40">
                              <CheckCircle className="w-2.5 h-2.5" />
                              current
                            </span>
                          )}
                          {doc.status === 'scheduled' && (
                            <span className="flex items-center gap-1 text-[10px] text-info font-semibold bg-info-bg px-1.5 py-0.2 rounded border border-info/40">
                              <Clock className="w-2.5 h-2.5" />
                              scheduled
                            </span>
                          )}
                          {doc.status === 'superseded' && (
                            <span className="flex items-center gap-1 text-[10px] text-warn font-semibold bg-warn-bg px-1.5 py-0.2 rounded border border-warn/40">
                              <Archive className="w-2.5 h-2.5" />
                              superseded
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-[13px] font-medium truncate text-ink mt-0.5">
                        {doc.title}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-ink-muted font-mono">
                        <span>{doc.filename}</span>
                        {docChunksCount > 0 && (
                          <span className="text-accent font-sans">{docChunksCount} chunks</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Center/Right: Navigation & Panel Toggle Controls */}
        <div className="flex items-center gap-2">
          {/* Pagination Controls */}
          <div className="flex items-center bg-surface-subtle rounded-[8px] border border-line p-0.5 text-xs text-ink-secondary">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || pdfLoading}
              className="p-1 hover:text-ink disabled:opacity-30 disabled:hover:text-ink-secondary rounded transition cursor-pointer"
              title="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono text-[11px] text-ink">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages || pdfLoading}
              className="p-1 hover:text-ink disabled:opacity-30 disabled:hover:text-ink-secondary rounded transition cursor-pointer"
              title="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center bg-surface-subtle rounded-[8px] border border-line p-0.5 text-xs text-ink-secondary">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
              className="p-1 hover:text-ink transition cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[10px] text-ink-muted">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(2.5, s + 0.25))}
              className="p-1 hover:text-ink transition cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Chunks Panel Toggle Button */}
          <button
            onClick={() => setIsChunksPanelOpen(!isChunksPanelOpen)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition cursor-pointer ${
              isChunksPanelOpen
                ? 'bg-accent-subtle text-accent border-line'
                : 'bg-surface-subtle hover:bg-surface text-ink-secondary border-line'
            }`}
            title={isChunksPanelOpen ? 'Collapse chunks sidebar' : 'Expand chunks sidebar'}
          >
            {isChunksPanelOpen ? (
              <PanelRightClose className="w-3.5 h-3.5 text-accent" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5 text-ink-muted" />
            )}
            <span className="hidden sm:inline">
              Page Chunks ({pageChunks.length})
            </span>
          </button>
        </div>
      </div>

      {/* 2. Main Workspace Body: Rendered Canvas + Collapsible Chunks Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* PDF Canvas Viewport */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-sunken transition-all">
          {pdfLoading ? (
            <div className="flex flex-col items-center justify-center text-ink-muted gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
              <p className="text-[12px]">Rendering PDF page {currentPage}...</p>
            </div>
          ) : pdfError ? (
            <div className="p-4 rounded-[8px] bg-danger-bg border border-line text-danger text-[13px] max-w-md text-center">
              <p className="font-semibold mb-1">Could not render PDF</p>
              <p className="font-mono text-[11px]">{pdfError}</p>
            </div>
          ) : (
            <div className="rounded-[8px] border border-line bg-white overflow-hidden transition-all duration-200">
              <canvas ref={canvasRef} className="block" />
            </div>
          )}
        </div>

        {/* 3. Collapsible Right Column: Page Chunks (Scrolls within viewport height) */}
        {isChunksPanelOpen && (
          <div className="w-full lg:w-80 bg-surface border-t lg:border-t-0 lg:border-l border-line flex flex-col shrink-0 min-h-0 overflow-hidden">
            <div className="p-3 border-b border-line bg-surface-subtle/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-accent" />
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Page {currentPage} Chunks ({pageChunks.length})
                </h4>
              </div>
              <button
                onClick={() => setIsChunksPanelOpen(false)}
                className="text-ink-muted hover:text-ink p-1 rounded hover:bg-surface-subtle transition cursor-pointer"
                title="Collapse sidebar"
              >
                <PanelRightClose className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Chunks List: strictly scrolls internally matching PDF canvas height */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
              {pageChunks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-ink-muted">
                  <Info className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-xs">No chunks loaded for page {currentPage}.</p>
                  <p className="text-[12px] mt-1 text-ink-muted">
                    Click "Load Corpus" to vectorize all document pages.
                  </p>
                </div>
              ) : (
                pageChunks.map((chunk, idx) => {
                  const isTargetChunk = highlightChunkId === chunk.id;
                  const hasVector = Boolean(chunk.vector && chunk.vector.length > 0);

                  let cleanText = chunk.text;
                  const match = cleanText.match(/^\[Document:[^\]]+\]\s*/);
                  if (match) {
                    cleanText = cleanText.slice(match[0].length);
                  }

                  return (
                    <div
                      key={chunk.id}
                      className={`p-3 rounded-[12px] border text-xs transition flex flex-col gap-2 ${
                        isTargetChunk
                          ? 'bg-accent-subtle border border-accent shadow-card ring-1 ring-accent'
                          : 'bg-surface-subtle border border-line hover:border-line-strong'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent-subtle text-accent border border-line-strong">
                            Chunk #{idx + 1}
                          </span>
                          <span className="font-mono text-[10px] text-ink-muted">
                            {chunk.id}
                          </span>
                        </div>
                        {hasVector && (
                          <span className="text-[9px] font-mono text-success bg-success-bg px-1.5 py-0.2 rounded border border-success/40">
                            384d Float32
                          </span>
                        )}
                      </div>

                      <p className="text-ink-secondary leading-relaxed font-sans line-clamp-6 select-text whitespace-pre-wrap">
                        {cleanText}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-line text-[11px] text-ink-muted font-mono">
                        <span>{cleanText.length} characters</span>
                        {onAskAboutChunk && (
                          <button
                            onClick={() => onAskAboutChunk(chunk)}
                            className="text-accent hover:underline flex items-center gap-1 font-sans font-medium cursor-pointer"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                            Query about this
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
