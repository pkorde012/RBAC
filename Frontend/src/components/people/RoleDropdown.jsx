export function RoleDropdown({
  value,
  options = [],
  onChange,
  disabled = false,
  ariaLabel = 'Select role',
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 text-xs font-medium text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {options.map((opt) => (
        <option key={opt.id || opt.key} value={opt.id || opt.key}>
          {opt.name || opt.label}
        </option>
      ))}
    </select>
  );
}
