import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { UserPlus, Mail, Lock, User } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      if (err.fields) {
        const map = {};
        err.fields.forEach((f) => { map[f.path] = f.message; });
        setFieldErrors(map);
      }
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 bg-paper">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display font-semibold text-2xl tracking-tight block mb-10 text-center text-ink">
         IdeaValidator
        </Link>

        <div className="border border-hairline rounded-lg bg-paper-dim p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-1">
            <UserPlus size={24} className="text-ledger" />
            <h1 className="font-display text-2xl font-medium text-ink">Create your account</h1>
          </div>
          <p className="text-sm text-slate mb-6">Start validating ideas in under a minute.</p>

          {error && (
            <div className="bg-rust/10 border border-rust/30 text-rust text-sm rounded px-3 py-2 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5 flex items-center gap-2">
                <User size={14} />
                Name
              </label>
              <input
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-hairline bg-paper-dim rounded px-3 py-2.5 text-sm focus:border-ledger outline-none transition-colors text-ink"
                placeholder="Ada Founder"
              />
              {fieldErrors.name && <p className="text-rust text-xs mt-1">{fieldErrors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5 flex items-center gap-2">
                <Mail size={14} />
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-hairline bg-paper-dim rounded px-3 py-2.5 text-sm focus:border-ledger outline-none transition-colors text-ink"
                placeholder="you@startup.com"
              />
              {fieldErrors.email && <p className="text-rust text-xs mt-1">{fieldErrors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-slate mb-1.5 flex items-center gap-2">
                <Lock size={14} />
                Password
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-hairline bg-paper-dim rounded px-3 py-2.5 text-sm focus:border-ledger outline-none transition-colors text-ink"
                placeholder="At least 8 characters"
              />
              {fieldErrors.password && <p className="text-rust text-xs mt-1">{fieldErrors.password}</p>}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-ink text-paper rounded py-2.5 font-medium hover:bg-ledger transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? 'Creating account…' : <><UserPlus size={16} /> Create account</>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-ink font-medium hover:text-ledger">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
