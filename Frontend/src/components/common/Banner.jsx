import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { cn } from '@/utils';

const VARIANT_STYLES = {
  info: {
    box: 'border-[var(--color-info-border)] bg-[var(--color-info-bg)] text-[var(--color-info)]',
    Icon: Info,
  },
  warning: {
    box: 'border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
    Icon: AlertTriangle,
  },
  danger: {
    box: 'border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger)]',
    Icon: ShieldAlert,
  },
  success: {
    box: 'border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]',
    Icon: CheckCircle2,
  },
  preview: {
    box: 'border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] text-[var(--color-brand-text)]',
    Icon: Info,
  },
};

export function Banner({ variant = 'info', title, children, action = null, className }) {
  const { box, Icon } = VARIANT_STYLES[variant] || VARIANT_STYLES.info;

  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-2.5 text-sm',
        box,
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-0.5">
          {title ? <p className="font-semibold">{title}</p> : null}
          {children ? <div className="text-sm">{children}</div> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
