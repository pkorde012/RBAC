export function PageSkeleton({ rows = 4 }) {
  return (
    <div aria-busy="true" aria-label="Loading workspace content" className="space-y-6 p-6">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]" />
        <div className="h-4 w-80 max-w-full rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="h-4 w-32 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
            <div className="mt-4 h-6 w-20 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
            <div className="mt-4 h-3 w-full rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
