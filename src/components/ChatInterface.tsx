import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Bookmark,
  ExternalLink,
  AlertOctagon,
  Copy,
  Check,
  Layers,
} from 'lucide-react';
import type { ChunkRecord } from '../types/corpus';
import type { RetrievedChunkMatch } from '../engine/promptAssembler';
import { STRICT_REFUSAL_MESSAGE } from '../engine/promptAssembler';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  isStreaming?: boolean;
  mode?: 'llm' | 'retrieval-fallback';
  citations?: RetrievedChunkMatch[];
}

export interface ChatInterfaceProps {
  messages: ChatMessage[];
  isGenerating: boolean;
  onSendMessage: (query: string) => void;
  onInspectCitation: (chunk: ChunkRecord, score?: number) => void;
  onOpenDevTools: (tab?: string) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  isGenerating,
  onSendMessage,
  onInspectCitation,
  onOpenDevTools,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;
    const query = inputText.trim();
    setInputText('');
    onSendMessage(query);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper to render message text with clickable citation badges
  const renderMessageContent = (msg: ChatMessage) => {
    const text = msg.text;
    const textTrimmed = text.trim();
    const hasRefusalPhrase =
      textTrimmed.includes(STRICT_REFUSAL_MESSAGE) ||
      textTrimmed.toLowerCase().includes('cannot find this information in the provided documentation') ||
      textTrimmed.toLowerCase().includes('does not contain this information') ||
      textTrimmed.toLowerCase().includes('do not contain this information') ||
      textTrimmed.toLowerCase().includes('does not contain any information');
    
    // An abstention is true ONLY if the response is essentially a refusal (short or lacking substantive operational answer)
    const isAbstained =
      hasRefusalPhrase &&
      textTrimmed.length < 180 &&
      !textTrimmed.includes('NU-OPS-') &&
      !textTrimmed.includes('According to');

    return (
      <div className="space-y-3">
        {/* Anti-Hallucination Guardrail Callout */}
        {isAbstained && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-warn-bg border border-line text-warn text-xs font-medium">
            <AlertOctagon className="w-4 h-4 text-warn shrink-0" />
            <span>
              <strong>Guardrail Triggered:</strong> Assistant abstained because the requested facts are not present in the indexed Northstar documentation.
            </span>
          </div>
        )}

        {/* Fallback Mode Note */}
        {msg.mode === 'retrieval-fallback' && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-info-bg border border-line text-info text-xs">
            <Layers className="w-3.5 h-3.5 text-info shrink-0" />
            <span>
              <strong>Semantic Retrieval Only:</strong> Generated using in-memory dot-product ranking without active WebGPU LLM.
            </span>
          </div>
        )}

        {/* Main Text Content */}
        <div className="text-sm leading-relaxed whitespace-pre-wrap select-text text-ink">
          {text}
          {msg.isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-accent animate-pulse align-middle" />
          )}
        </div>

        {/* Citations Badges Bar */}
        {msg.citations && msg.citations.length > 0 && (
          <div className="pt-2 border-t border-line mt-3">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-ink-muted">
              <Bookmark className="w-3.5 h-3.5 text-accent" />
              <span>Grounded Citations ({msg.citations.length}):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {msg.citations.map(({ chunk, score }, idx) => (
                <button
                  key={`${chunk.id}-${idx}`}
                  onClick={() => onInspectCitation(chunk, score)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-surface-subtle text-ink hover:bg-surface border border-line hover:border-accent/50 transition cursor-pointer"
                  title={`Click to view snippet from ${chunk.source} (Similarity: ${(
                    score * 100
                  ).toFixed(1)}%)`}
                >
                  <span className="font-mono text-[11px] font-semibold text-accent">
                    [{chunk.docId}, p. {chunk.page}]
                  </span>
                  <span className="text-[10px] text-ink-muted font-mono">
                    {(score * 100).toFixed(0)}%
                  </span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-surface rounded-[12px] border border-line overflow-hidden shadow-card">
      {/* Thread Container (Scrollable) */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-ink-muted max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-[8px] bg-accent-subtle border border-line flex items-center justify-center mb-4 text-accent">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-ink mb-1">
              Ask anything about Northstar Urgent Care
            </h3>
            <p className="text-[13px] text-ink-muted mb-6 leading-relaxed">
              Every answer is grounded in the in-memory vector index. Pick a test query from the
              evaluation bar above or type your own question below.
            </p>
            <div className="flex flex-wrap gap-2 justify-center text-xs">
              <span className="px-2.5 py-1 rounded-[4px] bg-surface-subtle text-ink border border-line">
                Unit-normalized Cosine Dot Product
              </span>
              <span className="px-2.5 py-1 rounded-[4px] bg-surface-subtle text-ink border border-line">
                100% In-Memory Local Heap
              </span>
              <span className="px-2.5 py-1 rounded-[4px] bg-surface-subtle text-ink border border-line">
                Zero Cloud Telemetry
              </span>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 text-sm animate-fadeIn ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-8 h-8 rounded-[8px] bg-accent flex items-center justify-center text-ink-inverse shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-[12px] p-4 shadow-card border ${
                  msg.sender === 'user'
                    ? 'bg-accent text-ink-inverse border-accent rounded-tr-none'
                    : 'bg-surface text-ink border-line rounded-tl-none'
                }`}
              >
                {/* Header info */}
                <div className="flex items-center justify-between text-[11px] mb-1.5 opacity-70">
                  <span className="font-semibold">
                    {msg.sender === 'user' ? 'You' : 'Northstar RAG Assistant'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {msg.sender === 'assistant' && (
                      <button
                        onClick={() => copyToClipboard(msg.text, msg.id)}
                        className="hover:text-ink-inverse transition"
                        title="Copy answer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-success" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {msg.sender === 'assistant' ? (
                  renderMessageContent(msg)
                ) : (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-surface-subtle flex items-center justify-center text-ink shrink-0 mt-0.5 border border-line">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Pinned Bottom Input Form Bar */}
      <div className="p-3 sm:p-4 bg-surface border-t border-line shrink-0 sticky bottom-0 z-20">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            aria-label="Ask a question about Northstar procedures, policies, or records"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask a question about Northstar procedures, policies, or records..."
            disabled={isGenerating}
            className="flex-1 bg-surface-subtle border border-line-strong focus:border-accent rounded-[8px] px-4 py-3 text-sm text-ink placeholder-ink-muted focus:outline-none transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            className={`px-5 py-3 rounded-[8px] font-semibold text-sm flex items-center gap-2 transition shadow-card cursor-pointer ${
              !inputText.trim() || isGenerating
                ? 'bg-surface-strong text-ink-muted cursor-not-allowed'
                : 'bg-accent hover:bg-accent-hover text-ink-inverse shadow-card'
            }`}
          >
            <span>{isGenerating ? 'Thinking...' : 'Ask'}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between text-[11px] text-ink-muted mt-2 px-1">
          <span>Grounding: all answers are verifiable against local PDF citations</span>
          <button
            onClick={() => onOpenDevTools('prompt')}
            className="text-accent hover:underline font-medium cursor-pointer"
          >
            Inspect Assembled System Prompt
          </button>
        </div>
      </div>
    </div>
  );
};
