export default function ReportSection({ title, score, icon: Icon, children }) {
  return (
    <section className="border border-hairline rounded-lg bg-paper-dim p-4 sm:p-6">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={20} className="text-slate" />}
          <h3 className="font-display text-base sm:text-lg font-bold text-ink">{title}</h3>
        </div>
        {score != null && (
          <span className="font-mono text-xs bg-ink text-paper rounded-full px-2.5 sm:px-3 py-1">
            {score}/100
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

export function FindingsList({ items }) {
  if (!items?.length) return <p className="text-sm text-slate italic">No findings available.</p>;
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="text-sm leading-relaxed flex gap-2 text-slate">
          <span className="text-signal mt-0.5">·</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
