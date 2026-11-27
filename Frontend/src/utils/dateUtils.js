/**
 * Date & expiry formatting helpers (avoiding dependency issues before date-fns finishes).
 */
export function isExpired(isoDate) {
  if (!isoDate) return false;
  return new Date(isoDate).getTime() < Date.now();
}

export function daysRemaining(isoDate) {
  if (!isoDate) return null;
  const diffMs = new Date(isoDate).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatExpiry(isoDate) {
  if (!isoDate) return 'No expiry';
  const remaining = daysRemaining(isoDate);
  if (remaining !== null && remaining < 0) return `Expired (${formatShortDate(isoDate)})`;
  if (remaining === 0) return 'Expires today';
  if (remaining !== null && remaining <= 7) return `Expires in ${remaining}d (${formatShortDate(isoDate)})`;
  return formatShortDate(isoDate);
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Never';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 14) return `${days}d ago`;
  return formatShortDate(isoDate);
}
