import { Badge } from '@/components/common';

export function RagBadge({ rag }) {
  const map = {
    green: { tone: 'success', label: 'On track' },
    amber: { tone: 'warning', label: 'At risk' },
    red: { tone: 'danger', label: 'Critical' },
  };
  const cfg = map[rag] || { tone: 'neutral', label: rag || 'Unknown' };
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function StatPair({ label, value, hint }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3.5">
      <p className="text-xs font-medium text-[var(--color-text-secondary)]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text)] tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-[var(--color-text-muted)]">{hint}</p> : null}
    </div>
  );
}

export function CompactRowList({ items = [], emptyText = 'No items to show.', renderItem }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-[var(--color-text-muted)]">{emptyText}</p>;
  }
  return <ul className="divide-y divide-[var(--color-border)]">{items.map(renderItem)}</ul>;
}
