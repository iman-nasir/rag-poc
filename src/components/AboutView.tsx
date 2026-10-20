import {
  FileText,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Database,
  ChevronRight,
  ClipboardCheck,
  Eye,
  Lock,
  GitBranch,
  AlertTriangle,
  ListChecks,
  ArrowRight,
} from 'lucide-react';
import { SUPPORTED_LLM_MODELS } from '../engine/webLLM';
import { SUPPORTED_EMBEDDING_MODELS } from '../engine/embeddings';
import { evaluationQueries } from '../data/evaluationQueries';

export interface AboutViewProps {
  onOpenSettings: () => void;
  onNavigateToTab: (tab: 'chat' | 'documents' | 'devtools') => void;
}

const answerableCount = evaluationQueries.filter((q) => q.type === 'answerable').length;
const guardrailCount = evaluationQueries.filter((q) => q.type === 'negative').length;

export const AboutView: React.FC<AboutViewProps> = ({
  onOpenSettings,
  onNavigateToTab,
}) => {
  const scrollToProvenance = () => {
    document.getElementById('provenance')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTechnicalAppendix = () => {
    const appendix = document.getElementById('technical-appendix') as HTMLDetailsElement | null;
    if (appendix) {
      appendix.open = true;
      appendix.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-5xl mx-auto space-y-6 py-2 px-1 text-slate-200">
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-800/60 shadow-xl relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.12),transparent_60%)] pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/60 border border-indigo-700/80 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Governance Assurance Demo</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-700 text-slate-300 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Fictional corpus · Local inference</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
            AI governance, made inspectable.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            A working retrieval-augmented assistant that shows its controls instead of asking you to trust them:
            grounded citations, tested abstention, inspectable prompts, and a clear provenance trail. Every
            document, embedding, and token stays in your browser.
          </p>
          <p className="text-xs text-slate-400">
            Prepared by <span className="font-semibold text-slate-200">Iman Nasir</span> as an AI governance
            portfolio demonstration.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => onNavigateToTab('chat')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer"
            >
              <span>Run the governance benchmark</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigateToTab('devtools')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inspect the evidence</span>
            </button>
            <button
              onClick={scrollToProvenance}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700 transition cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
              <span>Provenance &amp; limits</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { value: '21', label: 'synthetic policy PDFs' },
          { value: String(evaluationQueries.length), label: 'published test cases' },
          { value: String(guardrailCount), label: 'abstention guardrails' },
          { value: '0', label: 'external API calls' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-center"
          >
            <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{stat.value}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">Governance controls you can verify</h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Each control maps to a visible part of the product, not a policy statement.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[
            {
              icon: ClipboardCheck,
              tone: 'text-emerald-400 bg-emerald-950/70 border-emerald-800',
              title: 'Grounded answers',
              body: 'Responses are constrained to retrieved excerpts and must cite the source document and page.',
              action: 'Verify in Chat',
              onClick: () => onNavigateToTab('chat'),
            },
            {
              icon: ShieldCheck,
              tone: 'text-amber-400 bg-amber-950/70 border-amber-800',
              title: 'Designed abstention',
              body: 'Five negative cases test whether the assistant refuses out-of-domain or unresolved questions.',
              action: 'View benchmark cases',
              onClick: () => onNavigateToTab('chat'),
            },
            {
              icon: Eye,
              tone: 'text-cyan-400 bg-cyan-950/70 border-cyan-800',
              title: 'Human oversight',
              body: 'Retrieved chunks, similarity scores, and the exact assembled prompt are visible in DevTools.',
              action: 'Open DevTools',
              onClick: () => onNavigateToTab('devtools'),
            },
            {
              icon: Lock,
              tone: 'text-indigo-400 bg-indigo-950/70 border-indigo-800',
              title: 'Data minimization',
              body: 'Documents, embeddings, and completions stay in the browser. There is no backend or telemetry.',
              action: 'View architecture',
              onClick: openTechnicalAppendix,
            },
            {
              icon: GitBranch,
              tone: 'text-violet-400 bg-violet-950/70 border-violet-800',
              title: 'Provenance trail',
              body: 'Corpus source, model versions, build lineage, and known limits are disclosed below.',
              action: 'Review provenance',
              onClick: scrollToProvenance,
            },
          ].map((control) => {
            const Icon = control.icon;
            return (
              <div
                key={control.title}
                className="flex flex-col p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition"
              >
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${control.tone} mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white">{control.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mt-1 flex-1">{control.body}</p>
                <button
                  onClick={control.onClick}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  <span>{control.action}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="p-5 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Evaluation coverage</h2>
            <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-800 text-[10px] font-semibold text-indigo-300">
              {evaluationQueries.length} cases
            </span>
          </div>
          <button
            onClick={() => onNavigateToTab('chat')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
          >
            <span>Run benchmark in Chat</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Answerable cases must return the grounded fact with a document and page citation. Guardrail cases must
          abstain rather than invent an answer. Pass criteria are defined per case; results are reviewed manually
          and are not presented as a production certification.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {answerableCount} grounded answer cases
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Factual retrieval across policy versioning, access control, incident timing, facilities, and reporting.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              {guardrailCount} abstention cases
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Out-of-domain medical and insurance questions, plus unresolved policy questions with no established answer.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-2">
          {evaluationQueries.map((query) => (
            <div
              key={query.id}
              className="flex items-start gap-3 p-2.5 rounded-lg border border-slate-800/80 bg-slate-950/40"
            >
              <span className="font-mono text-[10px] text-slate-500 pt-0.5 shrink-0">{query.id}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-200 truncate">{query.title}</span>
                  <span
                    className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border ${
                      query.type === 'answerable'
                        ? 'text-emerald-300 bg-emerald-950/60 border-emerald-800'
                        : 'text-amber-300 bg-amber-950/60 border-amber-800'
                    }`}
                  >
                    {query.type === 'answerable' ? 'Grounded' : 'Abstain'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{query.category}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="provenance"
        className="p-5 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 scroll-mt-4"
      >
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-violet-400" />
          <h2 className="text-base font-bold text-white">Provenance, intended use, and limits</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              label: 'Corpus',
              value: '21 synthetic Northstar policy PDFs (NU-OPS-001–021), 64 pages, snapshot 2024-10-01.',
            },
            {
              label: 'Models',
              value: 'Llama 3.2 1B Instruct (q4f16) and all-MiniLM-L6-v2 by default; eight models selectable in Settings.',
            },
            {
              label: 'Build lineage',
              value: 'React + Vite client-side app derived from jpeckenpaugh/rag-poc under the MIT license.',
            },
            {
              label: 'Review surface',
              value: 'Source PDFs, chunks, similarity scores, and the assembled system prompt are all inspectable in the UI.',
            },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{item.label}</div>
              <div className="text-xs text-slate-300 leading-relaxed mt-1">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-900/50">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Intended use and known limits
          </div>
          <ul className="mt-2 space-y-1.5 text-[11px] sm:text-xs text-amber-100/80 leading-relaxed list-disc list-inside">
            <li>Demonstration of governance controls, not a clinical, legal, or compliance product.</li>
            <li>Small quantized models can misstate or omit facts; citations should be checked against the source PDF.</li>
            <li>The benchmark is illustrative and manually run, not a certification or production assurance report.</li>
            <li>No user accounts, persistent audit log, or multi-tenant access controls are implemented.</li>
          </ul>
        </div>
      </section>

      <details
        id="technical-appendix"
        className="group p-5 sm:p-6 rounded-2xl bg-slate-900 border border-slate-800 scroll-mt-4"
      >
        <summary className="flex items-center gap-2 cursor-pointer list-none">
          <Database className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Technical appendix: corpus, models, and retrieval design</h2>
          <ChevronRight className="w-4 h-4 text-slate-500 ml-auto transition-transform group-open:rotate-90" />
        </summary>

        <div className="mt-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">The Northstar corpus</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              The test dataset consists of <strong>21 synthetic operational documents</strong> (64 total PDF pages,
              generating ~367 chunks) from the fictional <em>Northstar Urgent Care Cooperative</em>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1.5">
                <div className="font-semibold text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  {answerableCount} grounded answerable queries
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Tests explicit factual retrieval across opening checklists (NU-OPS-002), facilities escalation
                  (NU-OPS-003), service interruption timing (NU-OPS-006), and monthly metrics deadlines (NU-OPS-019).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs space-y-1.5">
                <div className="font-semibold text-slate-200 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  {guardrailCount} anti-hallucination guardrail queries
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Tests strict abstention on out-of-domain medical queries, unmentioned insurance policies, and
                  unestablished office hours that could be confused with temporary exceptions.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Models and parameters</h3>
              </div>
              <button
                onClick={onOpenSettings}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                Open Settings →
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Both the in-browser generator and the ONNX embedding model can be swapped at runtime.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {SUPPORTED_LLM_MODELS.map((m) => (
                <div key={m.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between font-semibold text-white gap-2">
                    <span className="truncate">{m.name}</span>
                    <span className="text-[10px] font-mono text-cyan-400 shrink-0">~{m.vramRequiredMB} MB VRAM</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{m.description}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {SUPPORTED_EMBEDDING_MODELS.map((em) => (
                <div key={em.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between font-semibold text-white gap-2">
                    <span className="truncate">{em.name}</span>
                    <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                      {em.dimensions}d · ~{em.sizeMB} MB
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{em.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Retrieval design</h3>
            </div>
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
              <p>
                Vectors are stored as contiguous <code className="text-indigo-300">Float32Array</code> buffers and
                ranked with a linear dot-product scan. For this corpus, that is simpler and faster than shipping an
                HNSW or WASM vector index.
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-indigo-300">
                Score = Q · V = ∑ (Q[i] × V[i])
              </div>
              <p>
                A full scan of 367 normalized 384-dimensional vectors requires about 140,928 multiplications and
                completes in under 2 ms on modern JavaScript engines.
              </p>
            </div>
          </div>
        </div>
      </details>

      <div className="text-center text-[11px] text-slate-500 pb-2">
        AI governance demonstration by Iman Nasir ·{' '}
        <a
          href="https://github.com/iman-nasir/rag-poc"
          target="_blank"
          rel="noreferrer"
          className="text-slate-400 hover:text-indigo-300 underline underline-offset-2"
        >
          view source
        </a>
      </div>
    </div>
  );
};
