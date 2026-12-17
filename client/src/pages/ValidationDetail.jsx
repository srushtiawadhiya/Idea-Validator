import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import VerdictStamp from '../components/VerdictStamp.jsx';
import ScoreDial from '../components/ScoreDial.jsx';
import AgentStatusRow from '../components/AgentStatusRow.jsx';
import ReportSection, { FindingsList } from '../components/ReportSection.jsx';
import { api } from '../lib/api.js';
import { Download, Share2, Copy, Check, TrendingUp, Users, DollarSign, AlertTriangle, ExternalLink, FileText, ArrowLeft } from 'lucide-react';

const AGENT_ORDER = ['market', 'competition', 'monetization', 'risk'];
const isProcessing = (status) => !['completed', 'failed'].includes(status);

export default function ValidationDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [shareBusy, setShareBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/validations/${id}`);
      setData(res);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data || !isProcessing(data.validation.status)) return;
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [data, load]);

  async function handleShare() {
    setShareBusy(true);
    try {
      const res = await api.post(`/validations/${id}/share`);
      setData((prev) => ({
        ...prev,
        validation: { ...prev.validation, is_public: res.isPublic, share_slug: res.shareSlug },
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setShareBusy(false);
    }
  }

  function copyShareLink() {
    const url = `${window.location.origin}/share/${data.validation.share_slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadPdf() {
    if (!validation?.id) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const uniqueFilename = `Verdict-${validation.id.slice(0, 8)}-${timestamp}`;
    const originalTitle = document.title;
    document.title = uniqueFilename;
    setTimeout(() => { document.title = originalTitle; }, 1000);
    window.print();
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="max-w-3xl mx-auto px-6 py-12">
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-4 py-3">{error}</div>
        </main>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <main className="max-w-3xl mx-auto px-6 py-12">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-slate border-t-transparent rounded-full animate-spin" />
            <p className="font-mono text-sm text-slate">loading memo…</p>
          </div>
        </main>
      </div>
    );
  }

  const { validation, agentJobs } = data;
  const jobsByType = Object.fromEntries(agentJobs.map((j) => [j.agent_type, j]));
  const sourcesItems = validation.sources?.items || [];
  const synthesisExtra = validation.sources || {};

  return (
    <div className="min-h-screen bg-paper">
      <Navbar className="no-print" />

      <div className="print-header-bar hidden print:flex items-center justify-between px-8 py-4 border-b border-hairline bg-paper">
        <a href={window.location.origin} className="flex items-center gap-2 no-underline">
          <span className="font-display font-bold text-2xl tracking-tight text-ink">IdeaValidator</span>
          <span className="font-mono text-[10px] text-slate border border-hairline rounded px-1.5 py-0.5">MEMO</span>
        </a>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate hover:text-ink transition-colors mb-8 no-print"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>
        {/* Report header */}
        <div className="bg-paper">
          <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">
            Memo #{validation.id.slice(0, 8).toUpperCase()}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-medium mb-1 leading-snug text-ink">{validation.idea_text}</h1>
          {validation.target_market && (
            <p className="text-sm text-slate mb-6 sm:mb-8">Target market: {validation.target_market}</p>
          )}
          {!validation.target_market && <div className="mb-6 sm:mb-8" />}

          {validation.status === 'completed' && (
            <div className="border-2 border-ink rounded-xl bg-paper-dim p-5 sm:p-8 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 sm:gap-6">
                <div className="flex items-center justify-center gap-4 sm:gap-6 flex-1">
                  <VerdictStamp verdict={validation.verdict} size="lg" />
                  <ScoreDial score={validation.overall_score} size={96} label="Overall" />
                </div>
                <div className="flex-1 lg:border-l lg:border-hairline lg:pl-6">
                  <p className="text-sm leading-relaxed text-slate">{validation.verdict_summary}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live status */}
        {isProcessing(validation.status) && (
          <div className="space-y-3 mt-6">
            <div className="border border-hairline rounded-lg bg-paper-dim/40 px-4 py-3 mb-2">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-signal border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-medium font-mono text-slate uppercase tracking-wide">
                  Status: {validation.status}
                </p>
              </div>
            </div>
            {AGENT_ORDER.map((type) => (
              <AgentStatusRow key={type} agentType={type} status={jobsByType[type]?.status || 'queued'} />
            ))}
            <p className="text-xs text-slate text-center pt-2 font-mono">
              This updates automatically — no need to refresh.
            </p>
          </div>
        )}

        {validation.status === 'failed' && (
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded-lg px-4 py-4 mt-6">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={16} />
              <p className="font-medium">This validation failed to complete.</p>
            </div>
            <p>{validation.error_message || 'An unexpected error occurred. Please try submitting again.'}</p>
          </div>
        )}

        {validation.status === 'completed' && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-6 mb-6 no-print">
            <button
              onClick={handleDownloadPdf}
              className="bg-ink text-paper px-4 sm:px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-ledger transition-colors flex items-center justify-center gap-2 shadow-sm flex-1 sm:flex-none"
            >
              <Download size={16} />
              Download PDF
            </button>
            <button
              onClick={handleShare}
              disabled={shareBusy}
              className="border border-hairline px-4 sm:px-5 py-2.5 rounded-lg text-sm font-medium hover:border-ledger hover:bg-paper-dim/40 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-ink flex-1 sm:flex-none"
            >
              <Share2 size={16} />
              {validation.is_public ? 'Make private' : 'Create share link'}
            </button>
            {validation.is_public && (
              <button
                onClick={copyShareLink}
                className="font-mono text-xs text-ledger hover:underline flex items-center gap-1 w-full sm:w-auto"
              >
                {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> {`/share/${validation.share_slug} — copy link`}</>}
              </button>
            )}
          </div>
        )}

        {/* Report content */}
        {validation.status === 'completed' && (
          <div className="space-y-6">
              {/* Strengths / Concerns */}
              {(synthesisExtra.top_strengths || synthesisExtra.top_concerns) && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="border border-ledger/30 bg-ledger/5 rounded-lg p-4 sm:p-5">
                    <h3 className="text-xs uppercase tracking-widest text-ledger font-medium mb-3 flex items-center gap-2">
                      <TrendingUp size={16} />
                      Top strengths
                    </h3>
                    <FindingsList items={synthesisExtra.top_strengths} />
                  </div>
                  <div className="border border-rust/30 bg-rust/5 rounded-lg p-4 sm:p-5">
                    <h3 className="text-xs uppercase tracking-widest text-rust font-medium mb-3 flex items-center gap-2">
                      <AlertTriangle size={16} />
                      Top concerns
                    </h3>
                    <FindingsList items={synthesisExtra.top_concerns} />
                  </div>
                </div>
              )}

              {/* Next steps */}
              {synthesisExtra.recommended_next_steps && (
                <ReportSection title="Recommended next steps">
                  <FindingsList items={synthesisExtra.recommended_next_steps} />
                </ReportSection>
              )}

              {/* Agent sections */}
              <ReportSection title="Market" score={validation.market_result?.score} icon={TrendingUp}>
                <div className="space-y-2 sm:space-y-3 mb-4">
                  <p className="text-sm text-slate"><span className="font-medium text-ink">TAM:</span> {validation.market_result?.tam_estimate}</p>
                  <p className="text-sm text-slate"><span className="font-medium text-ink">Growth:</span> {validation.market_result?.growth_trend}</p>
                  <p className="text-sm text-slate"><span className="font-medium text-ink">Timing:</span> {validation.market_result?.market_timing}</p>
                </div>
                <FindingsList items={validation.market_result?.key_findings} />
              </ReportSection>

              <ReportSection title="Competition" score={validation.competition_result?.score} icon={Users}>
                <p className="text-sm mb-3 text-slate">
                  <span className="font-medium text-ink">Market saturation:</span>{' '}
                  <span className="uppercase font-mono text-xs">{validation.competition_result?.market_saturation}</span>
                </p>
                {validation.competition_result?.competitors?.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {validation.competition_result.competitors.map((c, i) => (
                      <div key={i} className="border border-hairline rounded px-3 py-2.5 bg-paper-dim">
                        <p className="text-sm font-medium text-ink">{c.name}</p>
                        <p className="text-xs text-slate">{c.description}</p>
                      </div>
                    ))}
                  </div>
                )}
                <FindingsList items={validation.competition_result?.key_findings} />
              </ReportSection>

              <ReportSection title="Monetization" score={validation.monetization_result?.score} icon={DollarSign}>
                <p className="text-sm mb-3 text-slate">
                  <span className="font-medium text-ink">Recommended model:</span> {validation.monetization_result?.recommended_model}
                </p>
                <FindingsList items={validation.monetization_result?.key_findings} />
              </ReportSection>

              <ReportSection title="Risk" score={validation.risk_result?.score} icon={AlertTriangle}>
                {validation.risk_result?.risks?.length > 0 && (
                  <div className="mb-4 space-y-2">
                    {validation.risk_result.risks.map((r, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <span className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                          r.severity === 'high' ? 'bg-rust/10 text-rust' : r.severity === 'medium' ? 'bg-signal/10 text-signal' : 'bg-ledger/10 text-ledger'
                        }`}>
                          {r.severity}
                        </span>
                        <span className="text-slate">{r.description}</span>
                      </div>
                    ))}
                  </div>
                )}
                <FindingsList items={validation.risk_result?.key_findings} />
              </ReportSection>

              {/* Sources */}
              {sourcesItems.length > 0 && (
                <div className="border-t border-hairline pt-6">
                  <h3 className="text-xs uppercase tracking-widest text-slate font-medium mb-3 flex items-center gap-2">
                    <FileText size={16} />
                    Sources
                  </h3>
                  <ol className="space-y-1.5">
                    {sourcesItems.map((s) => (
                      <li key={s.index} className="text-xs text-slate font-mono">
                        [{s.index}]{' '}
                        <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-ledger underline inline-flex items-center gap-1 print:break-all">
                          <span className="print:hidden">{s.title}</span>
                          <span className="hidden print:inline text-[10px] text-slate">
                            {s.url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, '')}
                          </span>
                          <ExternalLink size={10} className="shrink-0 no-print" />
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
          </div>
        )}
      </main>
    </div>
  );
}