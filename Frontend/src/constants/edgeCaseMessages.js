/**
 * Exact user-facing strings required by PLAN IQ RBAC spec (§5.6, §5.7, §5.9 R01–R15).
 */
export const EDGE_CASE_MESSAGES = {
  R01_LAST_OWNER: 'Transfer ownership first.',
  R03_OWNER_INACTIVE: 'Owner inactive',
  R04_REMOVED_FROM_PROJECT: 'You were removed from this project.',
  R04_NEEDS_OWNER: 'Needs owner',
  R05_NO_PM_BANNER: 'No project manager assigned to this project. Contact your PMO or Admin.',
  R05_CANNOT_REMOVE_LAST_PM: 'A project cannot be saved with zero Project Managers.',
  R07_NOT_FOUND: "This page doesn't exist or you don't have access.",
  R08_PLAN_DOWNGRADE: 'Not included in your plan — records remain read-only for 90 days.',
  R09_SEAT_LIMIT: 'Seat limit reached — ask an Owner to add seats.',
  R10_PERSONAL_DOMAIN_WARNING:
    'Personal email domain detected. Confirm you intend to invite this user to your internal organisation.',
  R10_DOMAIN_BLOCKED: 'Enterprise security policy requires a verified company email domain for internal invites.',
  R11_AI_PAUSED_PM_LOST_ACCESS: 'Paused — configuring PM lost access',
  R15_LINK_BOT_ACCOUNT: 'Link your account to use this.',
  FIELD_LEAVE_UNAVAILABLE: 'Unavailable',
  FIELD_HEALTH_GROUP_TOO_SMALL: 'Not enough people to show safely',
  GUEST_EXPIRED: 'Access expired',
  GUEST_EXPIRED_SUFFIX: '(expired guest)',
  AUDITOR_EXPIRED: 'Audit window expired',
};
