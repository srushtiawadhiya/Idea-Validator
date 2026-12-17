const STYLES = {
  GO: { color: '#2E5E4E', label: 'GO' },
  CONDITIONAL_GO: { color: '#C9A227', label: 'CONDITIONAL GO' },
  NO_GO: { color: '#8C2F1B', label: 'NO-GO' },
};

export default function VerdictStamp({ verdict, size = 'md' }) {
  const style = STYLES[verdict] || { color: '#5B6660', label: 'PENDING' };
  const sizeClass = size === 'lg' ? 'text-xl sm:text-2xl px-4 sm:px-5 py-2' : size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm sm:text-base px-3 sm:px-3.5 py-1.5';

  return (
    <span
      className={`verdict-stamp ${sizeClass}`}
      style={{ color: style.color }}
    >
      {style.label}
    </span>
  );
}
