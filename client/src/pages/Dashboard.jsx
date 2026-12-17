import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import VerdictStamp from '../components/VerdictStamp.jsx';
import { api } from '../lib/api.js';
import { Plus, FileText, Clock, CheckCircle, XCircle , Trash2 } from 'lucide-react';

const STATUS_LABEL = {
  pending: 'Queued',
  researching: 'Researching',
  analyzing: 'Analyzing',
  synthesizing: 'Synthesizing',
  completed: 'Completed',
  failed: 'Failed',
};

export default function Dashboard() {
  const [validations, setValidations] = useState(null);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let interval;
    async function load() {
      try {
        const data = await api.get('/validations');
        setValidations(data.validations);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
    // Light polling so in-progress runs flip to "Completed" without a manual refresh.
    interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const inProgress = validations?.filter((v) => !['completed', 'failed'].includes(v.status)) || [];
  const done = validations?.filter((v) => ['completed', 'failed'].includes(v.status)) || [];


  async function handleDelete(id) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this validation? This action cannot be undone.'
  );

  if (!confirmed) return;

  try {
    setDeletingId(id);
    setError('');

    await api.delete(`/validations/${id}`);

    // Remove deleted validation from the UI
    setValidations((previous) =>
      previous.filter((validation) => validation.id !== id)
    );
  } catch (err) {
    setError(err.message || 'Failed to delete validation.');
  } finally {
    setDeletingId(null);
  }
}

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-2">Your ledger</div>
            <h1 className="font-display text-2xl sm:text-3xl font-medium">Validations</h1>
          </div>
          <Link
            to="/new"
            className="bg-ink text-paper px-4 sm:px-5 py-2.5 rounded font-medium hover:bg-ledger transition-colors text-sm flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Plus size={16} />
            New validation
          </Link>
        </div>

        {error && (
          <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-4 py-3 mb-6">{error}</div>
        )}

        {validations === null && !error && (
          <p className="font-mono text-sm text-slate animate-pulse">loading ledger…</p>
        )}

        {validations && validations.length === 0 && (
          <div className="border border-dashed border-hairline rounded-lg p-10 sm:p-14 text-center bg-paper-dim">
            <FileText size={48} className="mx-auto mb-4 text-slate" />
            <p className="font-display text-xl mb-2 text-ink">No validations yet</p>
            <p className="text-sm text-slate mb-6">Submit your first idea and get a verdict in a couple of minutes.</p>
            <Link to="/new" className="inline-flex items-center justify-center gap-2 bg-ink text-paper px-5 py-2.5 rounded font-medium hover:bg-ledger transition-colors text-sm w-full sm:w-auto">
              <Plus size={16} />
              Validate an idea
            </Link>
          </div>
        )}

        {inProgress.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">In progress</h2>
            <div className="space-y-2">
              {inProgress.map((v) => (
                <Link
                  key={v.id}
                  to={`/validations/${v.id}`}
                  className="flex items-center justify-between border border-hairline rounded-lg bg-paper-dim px-4 sm:px-5 py-3 sm:py-4 hover:border-ledger transition-colors"
                >
                  <span className="text-sm font-medium truncate max-w-[200px] sm:max-w-md text-ink">{v.idea_text}</span>
                  <span className="font-mono text-xs text-signal flex items-center gap-2 shrink-0">
                    <Clock size={14} className="animate-pulse" />
                    <span className="hidden sm:inline">{STATUS_LABEL[v.status]}</span>
                    <span className="sm:hidden">Running</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {done.length > 0 && (
          <div>
            <h2 className="text-xs uppercase tracking-widest text-slate font-medium mb-3">Completed</h2>
            {/* Desktop table view */}
            <div className="hidden sm:block border border-hairline rounded-lg bg-paper-dim overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-xs uppercase tracking-wide text-slate">
                    <th className="px-5 py-3 font-medium">Idea</th>
                    <th className="px-5 py-3 font-medium">Score</th>
                    <th className="px-5 py-3 font-medium">IdeaValidator</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {done.map((v) => (
                    <tr key={v.id} className="border-b border-hairline last:border-0 hover:bg-paper-dim/40 transition-colors">
                      <td className="px-5 py-4">
                        <Link to={`/validations/${v.id}`} className="font-medium hover:text-ledger transition-colors line-clamp-1 text-ink">
                          {v.idea_text}
                        </Link>
                      </td>
                      <td className="px-5 py-4 font-mono">
                        {v.status === 'failed' ? <span className="text-rust">—</span> : `${v.overall_score}/100`}
                      </td>
                      <td className="px-5 py-4">
                        {v.status === 'failed' ? (
                          <span className="text-xs text-rust font-mono uppercase flex items-center gap-1">
                            <XCircle size={12} />
                            Failed
                          </span>
                        ) : (
                          <VerdictStamp verdict={v.verdict} size="sm" />
                        )}
                      </td>
                     <td className="px-5 py-4 text-slate font-mono text-xs">
  {new Date(v.created_at).toLocaleDateString()}
</td>

<td className="px-5 py-4 text-center">
  <button
    type="button"
    onClick={() => handleDelete(v.id)}
    disabled={deletingId === v.id}
    className="inline-flex items-center gap-1 text-rust hover:bg-rust/10 px-3 py-2 rounded transition-colors disabled:opacity-50"
    title="Delete validation"
  >
    <Trash2 size={16} />
    <span className="text-xs">
      {deletingId === v.id ? 'Deleting...' : 'Delete'}
    </span>
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile card view */}
            <div className="sm:hidden space-y-3">
          {done.map((v) => (
  <div
    key={v.id}
    className="border border-hairline rounded-lg bg-paper-dim p-4"
  >
    <Link
      to={`/validations/${v.id}`}
      className="block hover:text-ledger transition-colors"
    >
      <p className="text-sm font-medium mb-3 text-ink line-clamp-2">
        {v.idea_text}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate">
            {v.status === 'failed' ? '—' : `${v.overall_score}/100`}
          </span>

          {v.status === 'failed' ? (
            <span className="text-xs text-rust font-mono uppercase">
              <XCircle size={12} />
            </span>
          ) : (
            <VerdictStamp verdict={v.verdict} size="sm" />
          )}
        </div>

        <span className="text-xs text-slate font-mono">
          {new Date(v.created_at).toLocaleDateString()}
        </span>
      </div>
    </Link>

    <div className="mt-3 pt-3 border-t border-hairline">
      <button
        type="button"
        onClick={() => handleDelete(v.id)}
        disabled={deletingId === v.id}
        className="flex items-center gap-2 text-rust text-xs hover:bg-rust/10 px-3 py-2 rounded disabled:opacity-50"
      >
        <Trash2 size={14} />
        {deletingId === v.id ? 'Deleting...' : 'Delete validation'}
      </button>
    </div>
  </div>
))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
