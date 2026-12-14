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
import { Button } from './ui/Button';
import { Panel } from './ui/Panel';
import { Badge } from './ui/Badge';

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
    <div className="flex-1 flex flex-col max-w-[70rem] mx-auto space-y-6 py-2 px-1 text-ink">
      {/* Editorial masthead: no card, no gradient, accent rule. */}
      <div className="relative space-y-4 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] border border-line text-ink-secondary bg-surface text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            <span>AI Governance Assurance Demo</span>
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] border border-line text-ink-secondary bg-surface text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-success" />
            <span>Fictional corpus · Local inference</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight leading-tight font-display text-ink">
          AI governance, made inspectable.
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-3xl">
          A working retrieval-augmented assistant that shows its controls instead of asking you to trust them:
          grounded citations, tested abstention, inspectable prompts, and a clear provenance trail. Every
          document, embedding, and token stays in your browser.
        </p>
        <p className="text-xs text-ink-muted">
          Prepared by <span className="font-semibold text-ink">Iman Nasir</span> as an AI governance
          portfolio demonstration.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <Button onClick={() => onNavigateToTab('chat')}>
            <span>Run the governance benchmark</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
          <Button variant="secondary" onClick={() => onNavigateToTab('devtools')}>
            <Eye className="w-3.5 h-3.5" />
            <span>Inspect the evidence</span>
          </Button>
          <Button variant="ghost" onClick={scrollToProvenance}>
            <GitBranch className="w-3.5 h-3.5" />
            <span>Provenance &amp; limits</span>
          </Button>
        </div>
      </div>

      {/* Ruled 4-column stats strip (2x2 on mobile). */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y divide-line border-y border-line">
        {[
          { value: '21', label: 'synthetic policy PDFs' },
          { value: String(evaluationQueries.length), label: 'published test cases' },
          { value: String(guardrailCount), label: 'abstention guardrails' },
          { value: '0', label: 'external API calls' },
        ].map((stat) => (
          <div key={stat.label} className="py-3 text-center">
            <div className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">{stat.value}</div>
            <div className="text-[11px] text-ink-muted mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-success" />
              <h2 className="text-base font-semibold text-ink">Governance controls you can verify</h2>
            </div>
            <p className="text-[13px] text-ink-muted mt-1">
              Each control maps to a visible part of the product, not a policy statement.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[
            {
              icon: ClipboardCheck,
              iconTone: 'text-success bg-success-bg',
              title: 'Grounded answers',
              body: 'Responses are constrained to retrieved excerpts and must cite the source document and page.',
              action: 'Verify in Chat',
              onClick: () => onNavigateToTab('chat'),
            },
            {
              icon: ShieldCheck,
              iconTone: 'text-warn bg-warn-bg',
              title: 'Designed abstention',
              body: 'Five negative cases test whether the assistant refuses out-of-domain or unresolved questions.',
              action: 'View benchmark cases',
              onClick: () => onNavigateToTab('chat'),
            },
            {
              icon: Eye,
              iconTone: 'text-info bg-info-bg',
              title: 'Human oversight',
              body: 'Retrieved chunks, similarity scores, and the exact assembled prompt are visible in DevTools.',
              action: 'Open DevTools',
              onClick: () => onNavigateToTab('devtools'),
            },
            {
              icon: Lock,
              iconTone: 'text-accent bg-accent-subtle',
              title: 'Data minimization',
              body: 'Documents, embeddings, and completions stay in the browser. There is no backend or telemetry.',
              action: 'View architecture',
              onClick: openTechnicalAppendix,
            },
            {
              icon: GitBranch,
              iconTone: 'text-ink-secondary bg-surface-subtle',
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
                className="flex flex-col p-4 rounded-[12px] bg-surface border border-line hover:border-line-strong transition"
              >
                <div
                  className={`w-9 h-9 rounded-[8px] border border-line flex items-center justify-center ${control.iconTone} mb-3`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-ink">{control.title}</h3>
                <p className="text-[13px] text-ink-secondary leading-relaxed mt-1 flex-1">{control.body}</p>
                <button
                  onClick={control.onClick}
                  className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline cursor-pointer"
                >
                  <span>{control.action}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-accent" />
            <h2 className="text-base font-semibold text-ink">Evaluation coverage</h2>
            <Badge tone="neutral">{evaluationQueries.length} cases</Badge>
          </div>
          <button
            onClick={() => onNavigateToTab('chat')}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline cursor-pointer"
          >
            <span>Run benchmark in Chat</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[13px] text-ink-secondary leading-relaxed mt-3">
          Answerable cases must return the grounded fact with a document and page citation. Guardrail cases must
          abstain rather than invent an answer. Pass criteria are defined per case; results are reviewed manually
          and are not presented as a production certification.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <div className="p-3 rounded-[8px] border border-line bg-surface-subtle">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="w-2 h-2 rounded-full bg-success" />
              {answerableCount} grounded answer cases
            </div>
            <p className="text-[12px] text-ink-muted mt-1">
              Factual retrieval across policy versioning, access control, incident timing, facilities, and reporting.
            </p>
          </div>
          <div className="p-3 rounded-[8px] border border-line bg-surface-subtle">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <span className="w-2 h-2 rounded-full bg-warn" />
              {guardrailCount} abstention cases
            </div>
            <p className="text-[12px] text-ink-muted mt-1">
              Out-of-domain medical and insurance questions, plus unresolved policy questions with no established answer.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-2 mt-4">
          {evaluationQueries.map((query) => (
            <div
              key={query.id}
              className="flex items-start gap-3 p-2.5 rounded-[8px] border border-line bg-surface"
            >
              <span className="font-mono text-[11px] text-ink-muted pt-0.5 shrink-0">{query.id}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-ink truncate">{query.title}</span>
                  <Badge tone={query.type === 'answerable' ? 'success' : 'warn'}>
                    {query.type === 'answerable' ? 'Grounded' : 'Abstain'}
                  </Badge>
                </div>
                <div className="text-[12px] text-ink-muted mt-0.5">{query.category}</div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <section
        id="provenance"
        className="p-5 sm:p-6 rounded-[12px] bg-surface border border-line space-y-4 scroll-mt-4"
      >
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-accent" />
          <h2 className="text-base font-semibold text-ink">Provenance, intended use, and limits</h2>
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
            <div key={item.label} className="p-3 rounded-[8px] border border-line bg-surface-subtle">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">{item.label}</div>
              <div className="text-[13px] text-ink-secondary leading-relaxed mt-1">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-[8px] border border-line bg-warn-bg">
          <div className="flex items-center gap-2 text-[13px] font-bold text-warn">
            <AlertTriangle className="w-4 h-4" />
            Intended use and known limits
          </div>
          <ul className="mt-2 space-y-1.5 text-[12px] text-warn/90 leading-relaxed list-disc list-inside">
            <li>Demonstration of governance controls, not a clinical, legal, or compliance product.</li>
            <li>Small quantized models can misstate or omit facts; citations should be checked against the source PDF.</li>
            <li>The benchmark is illustrative and manually run, not a certification or production assurance report.</li>
            <li>No user accounts, persistent audit log, or multi-tenant access controls are implemented.</li>
          </ul>
        </div>
      </section>

      <details
        id="technical-appendix"
        className="group p-5 sm:p-6 rounded-[12px] bg-surface border border-line scroll-mt-4"
      >
        <summary className="flex items-center gap-2 cursor-pointer list-none">
          <Database className="w-5 h-5 text-accent" />
          <h2 className="text-base font-semibold text-ink">Technical appendix: corpus, models, and retrieval design</h2>
          <ChevronRight className="w-4 h-4 text-ink-muted ml-auto transition-transform group-open:rotate-90" />
        </summary>

        <div className="mt-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-ink">The Northstar corpus</h3>
            </div>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              The test dataset consists of <strong>21 synthetic operational documents</strong> (64 total PDF pages,
              generating ~367 chunks) from the fictional <em>Northstar Urgent Care Cooperative</em>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-[8px] border border-line bg-surface-subtle text-[12px] space-y-1.5">
                <div className="font-semibold text-ink flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  {answerableCount} grounded answerable queries
                </div>
                <p className="text-ink-muted leading-relaxed">
                  Tests explicit factual retrieval across opening checklists (NU-OPS-002), facilities escalation
                  (NU-OPS-003), service interruption timing (NU-OPS-006), and monthly metrics deadlines (NU-OPS-019).
                </p>
              </div>
              <div className="p-3 rounded-[8px] border border-line bg-surface-subtle text-[12px] space-y-1.5">
                <div className="font-semibold text-ink flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-warn" />
                  {guardrailCount} anti-hallucination guardrail queries
                </div>
                <p className="text-ink-muted leading-relaxed">
                  Tests strict abstention on out-of-domain medical queries, unmentioned insurance policies, and
                  unestablished office hours that could be confused with temporary exceptions.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-info" />
                <h3 className="text-sm font-semibold text-ink">Models and parameters</h3>
              </div>
              <button
                onClick={onOpenSettings}
                className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
              >
                Open Settings →
              </button>
            </div>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              Both the in-browser generator and the ONNX embedding model can be swapped at runtime.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
              {SUPPORTED_LLM_MODELS.map((m) => (
                <div key={m.id} className="p-3 rounded-[8px] border border-line bg-surface-subtle space-y-1">
                  <div className="flex items-center justify-between font-semibold text-ink gap-2">
                    <span className="truncate">{m.name}</span>
                    <span className="text-[11px] font-mono text-info shrink-0">~{m.vramRequiredMB} MB VRAM</span>
                  </div>
                  <p className="text-[12px] text-ink-muted">{m.description}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
              {SUPPORTED_EMBEDDING_MODELS.map((em) => (
                <div key={em.id} className="p-3 rounded-[8px] border border-line bg-surface-subtle space-y-1">
                  <div className="flex items-center justify-between font-semibold text-ink gap-2">
                    <span className="truncate">{em.name}</span>
                    <span className="text-[11px] font-mono text-success shrink-0">
                      {em.dimensions}d · ~{em.sizeMB} MB
                    </span>
                  </div>
                  <p className="text-[12px] text-ink-muted">{em.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-ink">Retrieval design</h3>
            </div>
            <div className="text-[13px] text-ink-secondary leading-relaxed space-y-2">
              <p>
                Vectors are stored as contiguous <code className="text-accent">Float32Array</code> buffers and
                ranked with a linear dot-product scan. For this corpus, that is simpler and faster than shipping an
                HNSW or WASM vector index.
              </p>
              <div className="p-3 rounded-[8px] border border-line bg-surface-subtle font-mono text-[12px] text-accent">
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

      <div className="text-center text-[12px] text-ink-muted pb-2">
        AI governance demonstration by Iman Nasir ·{' '}
        <a
          href="https://github.com/iman-nasir/rag-poc"
          target="_blank"
          rel="noreferrer"
          className="text-ink hover:text-accent underline underline-offset-2"
        >
          view source
        </a>
      </div>
    </div>
  );
};
