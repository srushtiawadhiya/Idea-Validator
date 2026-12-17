import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import VerdictStamp from '../components/VerdictStamp.jsx';
import ScoreDial from '../components/ScoreDial.jsx';
import ReportSection, { FindingsList } from '../components/ReportSection.jsx';
import { API_BASE } from '../lib/api.js';

export default function SharedReport() {
  const { slug } = useParams();
  const [validation, setValidation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/share/${slug}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.message || 'This report could not be found.');
        }
        const data = await res.json();
        setValidation(data.validation);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [slug]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-display text-2xl mb-2">Report not found</p>
          <p className="text-sm text-slate mb-6">{error}</p>
          <Link to="/" className="text-ledger font-medium hover:underline">Go to Verdict home</Link>
        </div>
      </div>
    );
  }

  if (!validation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-mono text-sm text-slate animate-pulse">loading memo…</p>
      </div>
    );
  }

  const synthesisExtra = validation.sources || {};
  const sourcesItems = synthesisExtra.items || [];

  return (
    <div className="min-h-screen">
      <header className="border-b border-hairline">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="font-display font-semibold text-xl sm:text-2xl tracking-tight">Verdict</Link>
          <span className="text-xs text-slate font-mono">Shared by {validation.author_name}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6 sm:space-y-8">
        <div>
          <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">Public memo</div>
          <h1 className="font-display text-xl sm:text-2xl font-medium mb-1 leading-snug">{validation.idea_text}</h1>
          {validation.target_market && <p className="text-sm text-slate">Target market: {validation.target_market}</p>}
        </div>

        <div className="border-2 border-ink rounded-lg bg-paper-dim p-5 sm:p-7 flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
          <VerdictStamp verdict={validation.verdict} size="lg" />
          <ScoreDial score={validation.overall_score} size={88} label="Overall" />
          <p className="text-sm leading-relaxed flex-1 min-w-[200px] sm:min-w-[240px]">{validation.verdict_summary}</p>
        </div>

        <ReportSection title="Market" score={validation.market_result?.score}>
          <p className="text-sm mb-3"><span className="font-medium">TAM:</span> {validation.market_result?.tam_estimate}</p>
          <FindingsList items={validation.market_result?.key_findings} />
        </ReportSection>

        <ReportSection title="Competition" score={validation.competition_result?.score}>
          <FindingsList items={validation.competition_result?.key_findings} />
        </ReportSection>

        <ReportSection title="Monetization" score={validation.monetization_result?.score}>
          <p className="text-sm mb-3"><span className="font-medium">Model:</span> {validation.monetization_result?.recommended_model}</p>
          <FindingsList items={validation.monetization_result?.key_findings} />
        </ReportSection>

        <ReportSection title="Risk" score={validation.risk_result?.score}>
          <FindingsList items={validation.risk_result?.key_findings} />
        </ReportSection>

        {sourcesItems.length > 0 && (
          <div className="border-t border-hairline pt-6">
            <h3 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">Sources</h3>
            <ol className="space-y-1.5">
              {sourcesItems.map((s) => (
                <li key={s.index} className="text-xs text-slate font-mono">
                  [{s.index}] <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-ledger underline">{s.title}</a>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="text-center pt-6 border-t border-hairline">
          <Link to="/register" className="text-ledger font-medium hover:underline text-sm">
            Validate your own idea on Verdict →
          </Link>
        </div>
      </main>
    </div>
  );
}
