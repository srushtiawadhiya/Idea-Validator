import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { api } from '../lib/api.js';

const DIMENSIONS = [
  { key: 'market', label: 'Market' },
  { key: 'competition', label: 'Competition' },
  { key: 'monetization', label: 'Monetization' },
  { key: 'risk', label: 'Risk' },
];

export default function BattleDetail() {
  const { id } = useParams();
  const [battle, setBattle] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/battles/${id}`);
      setBattle(res.battle);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!battle || battle.status === 'completed' || battle.status === 'failed') return;
    const interval = setInterval(load, 3000);
    return () => clearInterval(interval);
  }, [battle, load]);

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-3xl mx-auto px-6 py-12">
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-4 py-3">{error}</div>
        </main>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-3xl mx-auto px-6 py-12">
          <p className="font-mono text-sm text-slate animate-pulse">loading battle…</p>
        </main>
      </div>
    );
  }

  const isA = battle.winner_validation_id === battle.validation_a_id;
  const isB = battle.winner_validation_id === battle.validation_b_id;
  const comparison = battle.comparison || {};

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">Idea Battle</div>
        <h1 className="font-display text-xl sm:text-2xl font-medium mb-6 sm:mb-8">Head-to-head IdeaValidator</h1>

        {battle.status !== 'completed' && battle.status !== 'failed' && (
          <div className="border border-hairline rounded-lg bg-paper-dim/40 px-5 py-6 sm:py-8 text-center">
            <span className="font-mono text-sm text-signal animate-pulse">The partner is deliberating…</span>
          </div>
        )}

        {battle.status === 'failed' && (
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded-lg px-4 py-4">
            This battle failed to complete. Please try starting a new one.
          </div>
        )}

        {battle.status === 'completed' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Head to head cards */}
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
              <div className={`border-2 rounded-lg p-5 sm:p-6 bg-paper-dim ${isA ? 'border-ledger' : 'border-hairline opacity-70'}`}>
                {isA && <span className="font-mono text-[10px] uppercase tracking-widest text-ledger mb-2 block">★ Winner</span>}
                <p className="text-xs uppercase tracking-widest text-slate mb-2">Idea A</p>
                <p className="font-display font-medium leading-snug mb-4">{battle.idea_a_text}</p>
                <div className="font-mono text-2xl sm:text-3xl font-bold">{battle.score_a}<span className="text-sm text-slate">/100</span></div>
              </div>
              <div className={`border-2 rounded-lg p-5 sm:p-6 bg-paper-dim ${isB ? 'border-ledger' : 'border-hairline opacity-70'}`}>
                {isB && <span className="font-mono text-[10px] uppercase tracking-widest text-ledger mb-2 block">★ Winner</span>}
                <p className="text-xs uppercase tracking-widest text-slate mb-2">Idea B</p>
                <p className="font-display font-medium leading-snug mb-4">{battle.idea_b_text}</p>
                <div className="font-mono text-2xl sm:text-3xl font-bold">{battle.score_b}<span className="text-sm text-slate">/100</span></div>
              </div>
            </div>

            {/* Reasoning */}
            <div className="border-2 border-ink rounded-lg bg-paper-dim p-5 sm:p-6">
              <h3 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">The partner's call</h3>
              <p className="text-sm leading-relaxed mb-3">{battle.reasoning}</p>
              {comparison.deciding_factor && (
                <p className="text-sm font-medium border-t border-hairline pt-3">
                  Deciding factor: <span className="text-ledger">{comparison.deciding_factor}</span>
                </p>
              )}
            </div>

            {/* Dimension breakdown */}
            <div>
              <h3 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">Dimension breakdown</h3>
              <div className="border border-hairline rounded-lg bg-paper-dim divide-y divide-hairline">
                {DIMENSIONS.map(({ key, label }) => {
                  const d = comparison[key];
                  if (!d) return null;
                  const aWins = d.a_score >= d.b_score;
                  return (
                    <div key={key} className="px-4 sm:px-5 py-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">{label}</span>
                        <div className="font-mono text-sm flex items-center gap-2 sm:gap-3">
                          <span className={aWins ? 'text-ledger font-bold' : 'text-slate'}>{d.a_score}</span>
                          <span className="text-slate text-xs">vs</span>
                          <span className={!aWins ? 'text-ledger font-bold' : 'text-slate'}>{d.b_score}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate">{d.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
