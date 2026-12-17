import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../lib/api.js';
import { Lightbulb, Send, Sparkles } from 'lucide-react';

const EXAMPLES = [
  { idea: 'A Chrome extension that summarizes long Slack threads into 3 bullet points using AI', market: 'Remote teams at mid-size tech companies' },
  { idea: 'A marketplace connecting freelance veterinarians with pet owners for in-home visits', market: 'Urban pet owners in the US' },
  { idea: 'An AI tool that turns a podcast episode into a ready-to-post Twitter/X thread', market: 'Indie podcasters and content creators' },
];

export default function NewValidation() {
  const navigate = useNavigate();
  const [ideaText, setIdeaText] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api.post('/validations', { ideaText, targetMarket });
      navigate(`/validations/${data.validation.id}`);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  function useExample(ex) {
    setIdeaText(ex.idea);
    setTargetMarket(ex.market);
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">New submission</div>
        <h1 className="font-display text-2xl sm:text-3xl font-medium mb-2 text-ink">Describe the idea</h1>
        <p className="text-sm text-slate mb-6 sm:mb-8">
          Plain English is fine. Four agents will research market, competition, monetization, and risk —
          this usually takes 1–2 minutes.
        </p>

        {error && (
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-4 py-3 mb-6">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="border border-hairline rounded-lg bg-paper-dim p-5 sm:p-7 space-y-5">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5 flex items-center gap-2">
              <Sparkles size={14} />
              The idea
            </label>
            <textarea
              required
              minLength={20}
              rows={4}
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              placeholder="e.g. An AI-powered tool that validates startup ideas by researching market size, competitors, and monetization paths..."
              className="w-full border border-hairline bg-paper-dim rounded px-3 py-2.5 text-sm focus:border-ledger outline-none transition-colors resize-none text-ink"
            />
            <p className="text-xs text-slate mt-1">{ideaText.length}/4000 characters · minimum 20</p>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">
              Target market <span className="text-slate/60">(optional, but sharpens the research)</span>
            </label>
            <input
              value={targetMarket}
              onChange={(e) => setTargetMarket(e.target.value)}
              placeholder="e.g. Solo founders validating ideas before building"
              className="w-full border border-hairline bg-paper-dim rounded px-3 py-2.5 text-sm focus:border-ledger outline-none transition-colors text-ink"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || ideaText.trim().length < 20}
            className="w-full bg-ink text-paper rounded py-3 font-medium hover:bg-ledger transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? 'Submitting…' : <><Send size={16} /> Run validation</>}
          </button>
        </form>

        <div className="mt-6 sm:mt-8">
          <p className="text-xs uppercase tracking-widest text-slate font-medium mb-3 flex items-center gap-2">
            <Lightbulb size={14} />
            Or try an example
          </p>
          <div className="space-y-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.idea}
                onClick={() => useExample(ex)}
                className="w-full text-left border border-hairline rounded-lg px-4 py-3 text-sm hover:border-ledger hover:bg-paper-dim/40 transition-colors text-slate"
              >
                {ex.idea}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
