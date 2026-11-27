import { WIDGET_METADATA } from '@/permissions/dashboardRegistry';
import { cn } from '@/utils';

export function Widget({ widgetKey, data, isLoading, component: WidgetBody, className }) {
  const meta = WIDGET_METADATA[widgetKey] || { title: widgetKey, description: '' };

  return (
    <section
      aria-label={meta.title}
      className={cn(
        'flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] transition-colors duration-150',
        className
      )}
    >
      <header className="mb-3.5 flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[var(--color-text)]">
            {meta.title}
          </h3>
          {meta.description ? (
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{meta.description}</p>
          ) : null}
        </div>
      </header>

      <div className="flex-1">
        {isLoading ? (
          <div className="space-y-2.5" aria-busy="true">
            <div className="h-5 w-3/4 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
            <div className="h-4 w-1/2 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
            <div className="h-4 w-5/6 rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]" />
          </div>
        ) : WidgetBody ? (
          <WidgetBody data={data} />
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">Widget renderer missing.</p>
        )}
      </div>
    </section>
  );
}
