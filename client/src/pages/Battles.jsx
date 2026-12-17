import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../lib/api.js';

export default function Battles() {
  const navigate = useNavigate();
  const [validations, setValidations] = useState([]);
  const [battles, setBattles] = useState([]);
  const [ideaAId, setIdeaAId] = useState('');
  const [ideaBId, setIdeaBId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [vRes, bRes] = await Promise.all([api.get('/validations'), api.get('/battles')]);
        setValidations(vRes.validations.filter((v) => v.status === 'completed'));
        setBattles(bRes.battles);
      } catch (err) {
        setError(err.message || 'Failed to load data');
      }
    })();
  }, []);

  async function handleStart(e) {
    e.preventDefault();
    setError('');
    if (!ideaAId || !ideaBId) return setError('Pick two completed validations to compare.');
    if (ideaAId === ideaBId) return setError('Pick two different validations.');
    setSubmitting(true);
    try {
      const res = await api.post('/battles', { validationAId: ideaAId, validationBId: ideaBId });
      navigate(`/battles/${res.battle.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">Standout feature</div>
        <h1 className="font-display text-2xl sm:text-3xl font-medium mb-2">Idea Battle</h1>
        <p className="text-sm text-slate mb-6 sm:mb-8 max-w-xl">
          Pick two completed validations. An AI partner picks one winner — decisively — and explains why.
        </p>

        {validations.length < 2 ? (
          <div className="border border-dashed border-hairline rounded-lg p-8 sm:p-10 text-center mb-8 sm:mb-10">
            <p className="text-sm text-slate mb-4">You need at least two completed validations to start a battle.</p>
            <Link to="/new" className="text-ledger font-medium hover:underline text-sm">Validate another idea →</Link>
          </div>
        ) : (
          <form onSubmit={handleStart} className="border border-hairline rounded-lg bg-paper-dim p-5 sm:p-6 mb-8 sm:mb-10">
            {error && <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-3 py-2 mb-4">{error}</div>}
            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Idea A</label>
                <select
                  value={ideaAId}
                  onChange={(e) => setIdeaAId(e.target.value)}
                 className="w-full border border-hairline rounded px-3 py-2.5 text-sm bg-paper text-ink focus:border-ledger outline-none"
                >
                  <option value="">Select a validation…</option>
                  {validations.map((v) => (
                    <option key={v.id} value={v.id}>{v.idea_text.slice(0, 60)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5">Idea B</label>
                <select
                  value={ideaBId}
                  onChange={(e) => setIdeaBId(e.target.value)}
                 className="w-full border border-hairline rounded px-3 py-2.5 text-sm bg-paper text-ink focus:border-ledger outline-none"
                >
                  <option value="">Select a validation…</option>
                  {validations.map((v) => (
                    <option key={v.id} value={v.id}>{v.idea_text.slice(0, 60)}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto bg-ink text-paper px-5 py-2.5 rounded font-medium text-sm hover:bg-ledger transition-colors disabled:opacity-50"
            >
              {submitting ? 'Starting battle…' : 'Start battle'}
            </button>
          </form>
        )}

        {battles.length > 0 && (
          <div>
            <h2 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">Past battles</h2>
            <div className="space-y-2">
              {battles.map((b) => (
                <Link
                  key={b.id}
                  to={`/battles/${b.id}`}
                  className="flex items-center justify-between border border-hairline rounded-lg bg-paper-dim px-4 sm:px-5 py-3 sm:py-4 hover:border-ledger transition-colors"
                >
                  <span className="text-sm truncate max-w-[200px] sm:max-w-md">
                    {b.idea_a_text.slice(0, 36)}… <span className="text-slate">vs</span> {b.idea_b_text.slice(0, 36)}…
                  </span>
                  <span className="font-mono text-xs uppercase text-slate shrink-0">{b.status}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
