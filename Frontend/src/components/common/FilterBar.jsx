import { X } from 'lucide-react';
import { Button } from './Button';

export function FilterBar({ children, activeFilters = [], onClearAll }) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      {activeFilters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--color-text-muted)]">Active filters:</span>
          {activeFilters.map((filter) => (
            <span
              key={filter.key}
              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-medium text-[var(--color-text-secondary)]"
            >
              <span>
                {filter.label}: {filter.valueLabel}
              </span>
              <button
                type="button"
                onClick={filter.onClear}
                aria-label={`Remove ${filter.label} filter`}
                className="rounded-xs p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          {onClearAll ? (
            <Button variant="ghost" size="sm" onClick={onClearAll} className="h-6 px-2 text-xs">
              Clear all
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
