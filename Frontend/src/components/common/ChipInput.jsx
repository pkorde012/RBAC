import { useId, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ChipInput({
  label = 'Email addresses',
  values = [],
  onChange,
  placeholder = 'Type or paste email addresses, press Enter',
  helpText,
  error,
}) {
  const id = useId();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const [draft, setDraft] = useState('');

  const addEmails = (rawText) => {
    const tokens = rawText
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (tokens.length === 0) return;

    const next = [...values];
    for (const token of tokens) {
      if (!next.includes(token)) {
        next.push(token);
      }
    }
    onChange(next);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
      if (draft.trim()) {
        e.preventDefault();
        addEmails(draft);
      }
    } else if (e.key === 'Backspace' && !draft && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-text)]">
        {label}
      </label>
      <div
        className={cn(
          'flex min-h-11 flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] border bg-[var(--color-surface)] p-2 focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-[var(--color-focus)]',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border-strong)]'
        )}
      >
        {values.map((email) => {
          const valid = EMAIL_RE.test(email);
          return (
            <span
              key={email}
              className={cn(
                'inline-flex items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium',
                valid
                  ? 'border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)]'
                  : 'border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] text-[var(--color-danger)]'
              )}
            >
              <span>{email}</span>
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== email))}
                aria-label={`Remove ${email}`}
                className="rounded-xs p-0.5 hover:bg-black/10"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          );
        })}
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (draft.trim()) addEmails(draft);
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text');
            if (/[\s,;]+/.test(pasted)) {
              e.preventDefault();
              addEmails(pasted);
            }
          }}
          placeholder={values.length === 0 ? placeholder : 'Add another email...'}
          aria-describedby={error ? errorId : helpText ? helpId : undefined}
          className="min-w-44 flex-1 bg-transparent text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)]"
        />
      </div>
      {helpText ? (
        <p id={helpId} className="text-xs text-[var(--color-text-muted)]">
          {helpText}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
