import { Inbox } from 'lucide-react';
import { cn } from '@/utils';

export function EmptyState({ icon: Icon = Inbox, title, description, action = null, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-10 text-center',
        className
      )}
    >
      <Icon className="h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-[var(--color-text)]">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm text-[var(--color-text-secondary)]">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
