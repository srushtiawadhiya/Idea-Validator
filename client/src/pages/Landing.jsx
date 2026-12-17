import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { TrendingUp, Users, DollarSign, AlertTriangle, Search, Brain, Zap, Shield, CheckCircle, ArrowRight, FileText, Swords } from 'lucide-react';

const AGENTS = [
  { name: 'Market', desc: 'Sizes the opportunity and growth trend, cited from live sources.', icon: TrendingUp },
  { name: 'Competition', desc: 'Maps who else is building this and where the gaps are.', icon: Users },
  { name: 'Monetization', desc: 'Benchmarks pricing against comparable products in the category.', icon: DollarSign },
  { name: 'Risk', desc: 'Surfaces the specific reasons this could fail — regulatory, technical, market.', icon: AlertTriangle },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-paper/80 backdrop-blur-md border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-display font-bold text-xl sm:text-2xl tracking-tight text-ink hover:text-ledger transition-colors cursor-pointer">
              IdeaValidator
            </button>
            <span className="font-mono text-[10px] text-slate border border-hairline rounded px-1.5 py-0.5 bg-white/50">MEMO</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="text-sm font-medium bg-ink text-paper px-4 sm:px-5 py-2.5 rounded-lg hover:bg-ledger transition-all hover:shadow-lg"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate hover:text-ink transition-colors px-3 py-2 hidden sm:block">
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-ink text-paper px-4 sm:px-5 py-2.5 rounded-lg hover:bg-ledger transition-all hover:shadow-lg"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-16 sm:pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-16 items-center">
        <div>
          <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-4 sm:mb-5">
            Idea → Validator, in minutes
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.05] font-medium tracking-tight mb-4 sm:mb-6 text-ink">
            Before you build it,<br />get the verdict.
          </h1>
          <p className="text-base sm:text-lg text-slate leading-relaxed mb-6 sm:mb-9 max-w-lg">
            Describe a startup idea in plain English. Four AI analysts research the market,
            competitors, monetization, and risk — grounded in real web sources, not guesses —
            and a partner-level verdict tells you whether to build it.
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Link
              to="/login"
              className="bg-ink text-paper px-6 py-3.5 rounded font-medium hover:bg-ledger transition-colors flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              Validate your idea
              <ArrowRight size={16} />
            </Link>
            <span className="text-sm text-slate font-mono">no credit card · 4 agents · ~2 min</span>
          </div>
        </div>

        {/* Signature element: a memo-card with stamp, tilted like a real document on a desk */}
        <div className="relative order-first lg:order-none">
          <div className="absolute -inset-3 sm:-inset-4 bg-ink/5 rounded-lg rotate-2" aria-hidden="true" />
          <div className="relative bg-paper-dim border-2 border-ink rounded-lg p-5 sm:p-7 shadow-xl -rotate-1">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-4">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate">Validation Memo · #A41F</span>
              {/* <span className="font-mono text-[10px] text-slate">Jun 24, 2026</span> */}
            </div>
            <div className="text-xs uppercase tracking-widest text-slate mb-1">The Idea</div>
            <p className="font-display text-base sm:text-lg font-medium mb-4 sm:mb-5 leading-snug text-ink">
              "AI-powered SaaS startup validator for first-time founders"
            </p>
            <div className="flex items-center gap-4 sm:gap-5 mb-4 sm:mb-5">
              <span className="verdict-stamp text-base sm:text-lg px-3 sm:px-4 py-1.5" style={{ color: '#2E5E4E' }}>GO</span>
              <div className="font-mono">
                <span className="text-2xl sm:text-3xl font-bold text-ink">78</span>
                <span className="text-slate text-sm">/100</span>
              </div>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate">
              <li>· Market: underserved at the pre-seed price point [2]</li>
              <li>· Competition: few players combine all 4 agent types [5]</li>
              <li>· Risk: model cost scales with usage — watch margins</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── Agents ─────────────────────────────────────────── */}
      <section className="border-t border-hairline bg-paper-dim/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-3">The committee</div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium mb-8 sm:mb-10 max-w-xl text-ink">
            Four analysts research your idea in parallel.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {AGENTS.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={a.name} className="border border-hairline rounded-lg p-4 sm:p-5 bg-paper-dim hover:border-ledger hover:shadow-lg transition-all duration-300">
                  <div className="font-mono text-xs text-signal mb-3">0{i + 1}</div>
                  <Icon size={24} className="mb-3 text-slate" />
                  <h3 className="font-display text-lg font-medium mb-2 text-ink">{a.name}</h3>
                  <p className="text-sm text-slate leading-relaxed">{a.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-3">How it works</div>
        <h2 className="font-display text-2xl sm:text-3xl font-medium mb-10 sm:mb-12 max-w-xl text-ink">
          From a sentence to a sourced verdict.
        </h2>
        <div className="grid md:grid-cols-3 gap-8 sm:gap-10">
          <div>
            <div className="w-12 h-12 rounded-full bg-ledger/10 flex items-center justify-center mb-4">
              <Search size={24} className="text-ledger" />
            </div>
            <h3 className="font-medium mb-2 text-ink">Describe the idea</h3>
            <p className="text-sm text-slate leading-relaxed">
              Plain English. A sentence or a paragraph — whatever you've got, plus who it's for.
            </p>
          </div>
          <div>
            <div className="w-12 h-12 rounded-full bg-signal/10 flex items-center justify-center mb-4">
              <Brain size={24} className="text-signal" />
            </div>
            <h3 className="font-medium mb-2 text-ink">Watch the research run</h3>
            <p className="text-sm text-slate leading-relaxed">
              Four agents search the live web and analyze in parallel. You see each one complete in real time.
            </p>
          </div>
          <div>
            <div className="w-12 h-12 rounded-full bg-rust/10 flex items-center justify-center mb-4">
              <CheckCircle size={24} className="text-rust" />
            </div>
            <h3 className="font-medium mb-2 text-ink">Get the memo</h3>
            <p className="text-sm text-slate leading-relaxed">
              A scored, cited, GO / NO-GO verdict — exportable as a PDF or shareable by link.
            </p>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="border-t border-hairline bg-paper-dim/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="font-mono text-xs text-slate uppercase tracking-[0.2em] mb-3">Key Features</div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium mb-8 sm:mb-10 max-w-xl text-ink">
            Built for accuracy and depth.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-rust/10 flex items-center justify-center">
                  <Shield size={20} className="text-rust" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">Hallucination Detection</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Every claim is grounded in real web sources with specific citations.
              </p>
            </div>
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-signal/10 flex items-center justify-center">
                  <Zap size={20} className="text-signal" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">Multi-Agent Analysis</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Four specialized AI agents research in parallel for comprehensive insights.
              </p>
            </div>
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-ledger/10 flex items-center justify-center">
                  <FileText size={20} className="text-ledger" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">PDF Export & Sharing</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Export professional PDF memos or share via public links.
              </p>
            </div>
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-signal/10 flex items-center justify-center">
                  <Swords size={20} className="text-signal" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">Idea Battle Mode</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Compare multiple startup ideas head-to-head with score-based ranking.
              </p>
            </div>
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-ledger/10 flex items-center justify-center">
                  <TrendingUp size={20} className="text-ledger" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">Real-Time Progress</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Watch validation progress in real-time as agents complete research.
              </p>
            </div>
            <div className="bg-paper-dim border border-hairline rounded-lg p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-rust/10 flex items-center justify-center">
                  <AlertTriangle size={20} className="text-rust" />
                </div>
                <h3 className="font-display text-lg font-medium text-ink">Risk Assessment</h3>
              </div>
              <p className="text-sm text-slate leading-relaxed">
                Comprehensive risk analysis covering market, technical, and regulatory factors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA Section ─────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-medium mb-4 text-ink">Ready to validate your idea?</h2>
        <p className="text-base sm:text-lg text-slate mb-6 sm:mb-8 max-w-2xl mx-auto">
          Join thousands of founders who have used Verdict to make smarter decisions about their startup ideas.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 bg-ink text-paper px-6 sm:px-8 py-3.5 sm:py-4 rounded font-medium hover:bg-ledger transition-colors text-base sm:text-lg w-full sm:w-auto"
        >
          Get started for free
          <ArrowRight size={20} />
        </Link>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-hairline bg-paper-dim/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="font-display font-semibold text-xl sm:text-2xl tracking-tight text-ink hover:text-ledger transition-colors cursor-pointer">
                IdeaValidator
              </button>
              <span className="font-mono text-[10px] text-slate border border-hairline rounded px-1.5 py-0.5">MEMO</span>
            </div>
            <div className="flex items-center gap-4 sm:gap-6 text-sm text-slate">
              <Link to="/register" className="hover:text-ink transition-colors">Get Started</Link>
              <Link to="/login" className="hover:text-ink transition-colors">Log In</Link>
            </div>
            <div className="text-xs text-slate font-mono">
              © 2026 IdeaValidator
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
