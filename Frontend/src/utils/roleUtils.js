import { ROLE_LABELS } from '@/constants';

export const EXTERNAL_ROLE_KEYS = new Set(['client', 'guest', 'auditor']);
export const ORG_ROLE_KEYS = new Set([
  'owner',
  'admin',
  'pmo',
  'exec',
  'finance',
  'resource',
  'member',
]);
export const PROJECT_ROLE_KEYS = new Set(['pm', 'lead', 'po', 'contributor', 'qa', 'viewer']);

export function isExternalRole(roleKey) {
  return EXTERNAL_ROLE_KEYS.has(roleKey);
}

export function isInternalRole(roleKey) {
  return ORG_ROLE_KEYS.has(roleKey);
}

export function getRoleLabel(roleKey, customRoles = []) {
  if (ROLE_LABELS[roleKey]) return ROLE_LABELS[roleKey];
  const custom = customRoles.find((r) => r.id === roleKey || r.key === roleKey);
  return custom?.name || roleKey || 'Unknown';
}

const INTERNAL_TO_CLIENT_STATUS = {
  backlog: 'Not started',
  todo: 'Not started',
  in_progress: 'In progress',
  in_review: 'Ready for review',
  ready_for_review: 'Ready for review',
  qa: 'Ready for review',
  qa_failed: 'In progress',
  done: 'Approved',
  approved: 'Approved',
  changes_requested: 'Changes requested',
};

/**
 * Maps internal workflow statuses onto the simplified 5-state Client Portal status model (§5.7).
 */
export function toClientPortalStatus(internalStatus) {
  return INTERNAL_TO_CLIENT_STATUS[internalStatus] || 'In progress';
}
