import { EDGE_CASE_MESSAGES } from '@/constants';

/**
 * Defense-in-depth helpers for §5.6 field-level visibility.
 * Backend strips restricted fields; frontend never renders "$0", "—", or guessed sums when null/undefined.
 */

export function formatRate(rateValue, currency = 'INR') {
  if (rateValue === null || rateValue === undefined) return null;
  const num = Number(rateValue);
  if (Number.isNaN(num)) return null;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatBudget(amount, currency = 'INR') {
  if (amount === null || amount === undefined) return null;
  const num = Number(amount);
  if (Number.isNaN(num)) return null;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Shows per-person breakdown only if returned by API; otherwise falls back strictly to hoursTotal.
 */
export function formatHours(breakdown, hoursTotal) {
  const safeTotal =
    hoursTotal !== null && hoursTotal !== undefined ? `${Number(hoursTotal).toFixed(1)}h` : null;
  if (!Array.isArray(breakdown) || breakdown.length === 0) {
    return {
      totalLabel: safeTotal,
      breakdown: null,
    };
  }
  return {
    totalLabel: safeTotal,
    breakdown: breakdown.map((entry) => ({
      ...entry,
      hoursLabel: `${Number(entry.hours).toFixed(1)}h`,
    })),
  };
}

/**
 * Substitutes exact §5.6 copy ("Unavailable") when leave reason is hidden or absent.
 */
export function formatLeaveReason(reason) {
  if (reason === null || reason === undefined || reason === '') {
    return EDGE_CASE_MESSAGES.FIELD_LEAVE_UNAVAILABLE;
  }
  return reason;
}

/**
 * Returns backend's group message for <5 member team health aggregates (§5.6).
 */
export function formatTeamHealthAggregate(aggregatePayload) {
  if (!aggregatePayload) return null;
  if (aggregatePayload.suppressed || typeof aggregatePayload.score !== 'number') {
    return {
      suppressed: true,
      message: aggregatePayload.message || EDGE_CASE_MESSAGES.FIELD_HEALTH_GROUP_TOO_SMALL,
    };
  }
  return {
    suppressed: false,
    score: aggregatePayload.score,
    trend: aggregatePayload.trend,
  };
}

/**
 * Excludes private personal tasks from shared team lists, search, and AI queues (§5.6).
 */
export function filterSharedTasks(tasks = [], currentUserId) {
  return tasks.filter((task) => !task.isPrivate || task.createdBy === currentUserId);
}
