import { TrendingUp, Users, DollarSign, AlertTriangle, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';

const ICONS = {
  market: TrendingUp,
  competition: Users,
  monetization: DollarSign,
  risk: AlertTriangle,
};

const LABELS = {
  market: 'Market',
  competition: 'Competition',
  monetization: 'Monetization',
  risk: 'Risk',
};

const STATUS_STYLE = {
  queued: { text: 'Queued', cls: 'text-slate', icon: Clock },
  running: { text: 'Researching…', cls: 'text-signal', icon: Loader2 },
  completed: { text: 'Done', cls: 'text-ledger', icon: CheckCircle },
  failed: { text: 'Failed', cls: 'text-rust', icon: XCircle },
};

export default function AgentStatusRow({ agentType, status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.queued;
  const Icon = ICONS[agentType];
  const StatusIcon = s.icon;

  return (
    <div className="flex items-center justify-between border border-hairline rounded-lg bg-paper-dim px-3 sm:px-4 py-3 sm:py-3.5">
      <div className="flex items-center gap-2 sm:gap-3">
        <Icon size={18} className="text-slate" />
        <span className="text-sm font-medium text-ink">{LABELS[agentType]}</span>
      </div>
      <span className={`font-mono text-xs flex items-center gap-1.5 sm:gap-2 ${s.cls}`}>
        {status === 'running' ? (
          <StatusIcon size={14} className="animate-spin" />
        ) : (
          <StatusIcon size={14} />
        )}
        <span className="hidden sm:inline">{s.text}</span>
        <span className="sm:hidden">{status === 'running' ? 'Running' : status === 'completed' ? 'Done' : status === 'failed' ? 'Failed' : 'Queued'}</span>
      </span>
    </div>
  );
}
