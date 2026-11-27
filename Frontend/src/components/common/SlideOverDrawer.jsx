import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '@/utils';

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

export function SlideOverDrawer({ open, onClose, title, subtitle, children, footer, size = 'lg' }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[var(--z-dialog)]">
      <DialogBackdrop className="fixed inset-0 bg-slate-950/35" />
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
            <DialogPanel
              className={cn(
                'pointer-events-auto flex w-screen flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-md)]',
                SIZE_CLASSES[size] || SIZE_CLASSES.lg
              )}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-6 py-4">
                <div>
                  <DialogTitle className="text-lg font-semibold text-[var(--color-text)]">
                    {title}
                  </DialogTitle>
                  {subtitle ? (
                    <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

              {footer ? (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-3">
                  {footer}
                </div>
              ) : null}
            </DialogPanel>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
