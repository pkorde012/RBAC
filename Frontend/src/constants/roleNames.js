/**
 * Canonical definitions for the 16 PLAN IQ system roles (§5.2).
 */
export const ORG_ROLES = [
  {
    key: 'owner',
    label: 'Owner',
    category: 'org',
    description: 'Full control including billing, deleting the organisation, and transferring ownership.',
  },
  {
    key: 'admin',
    label: 'Admin',
    category: 'org',
    description: 'IT and operations administration except billing, org deletion, and Owner changes.',
  },
  {
    key: 'pmo',
    label: 'PMO / Portfolio Manager',
    category: 'org',
    description: 'Sees and manages all projects, staffing, budgets, and portfolio reports.',
  },
  {
    key: 'exec',
    label: 'Executive Viewer',
    category: 'org',
    description: 'Read-only portfolio dashboards, reports, and project overviews without timesheets or cost rates.',
  },
  {
    key: 'finance',
    label: 'Finance Manager',
    category: 'org',
    description: 'Manages rates, budgets, timesheet locks, invoices, and profitability across all projects.',
  },
  {
    key: 'resource',
    label: 'Resource Manager',
    category: 'org',
    description: 'Manages people skills, availability, leave, and project allocations without financials.',
  },
  {
    key: 'member',
    label: 'Member',
    category: 'org',
    description: 'Default internal user. Sees joined projects, own tasks, and own timesheets.',
  },
];

export const PROJECT_ROLES = [
  {
    key: 'pm',
    label: 'Project Manager',
    category: 'project',
    description: 'Full project delivery control: settings, members, sprints, budget totals, portal, AI autonomy.',
  },
  {
    key: 'lead',
    label: 'Team Lead / Scrum Master',
    category: 'project',
    description: 'Runs sprints and boards, assigns work, approves team timesheets and team AI actions.',
  },
  {
    key: 'po',
    label: 'Product Owner',
    category: 'project',
    description: 'Owns epics, backlog priority, acceptance criteria, and releases.',
  },
  {
    key: 'contributor',
    label: 'Contributor',
    category: 'project',
    description: 'Works on assigned stories and tasks, updates own status, logs time, and comments.',
  },
  {
    key: 'qa',
    label: 'QA / Tester',
    category: 'project',
    description: 'Contributor permissions plus full control of test plans, test runs, and bugs.',
  },
  {
    key: 'viewer',
    label: 'Project Viewer',
    category: 'project',
    description: 'Read-only visibility across project overview, board, timeline, files, and status reports.',
  },
];

export const EXTERNAL_ROLES = [
  {
    key: 'client',
    label: 'Client',
    category: 'external',
    description: 'Sees only the Client Portal for invited projects and approves or rejects deliverables.',
  },
  {
    key: 'guest',
    label: 'Guest Collaborator',
    category: 'external',
    description: 'Limited Contributor rights on explicitly shared tasks with automatic expiry (default 90 days).',
  },
  {
    key: 'auditor',
    label: 'Auditor',
    category: 'external',
    description: 'Time-boxed read-only access to selected projects and the audit log (default 30 days).',
  },
];

export const ALL_SYSTEM_ROLES = [...ORG_ROLES, ...PROJECT_ROLES, ...EXTERNAL_ROLES];

export const ROLE_LABELS = Object.fromEntries(ALL_SYSTEM_ROLES.map((r) => [r.key, r.label]));

export const CLIENT_PORTAL_STATUSES = [
  'Not started',
  'In progress',
  'Ready for review',
  'Approved',
  'Changes requested',
];

export const PERSONAL_EMAIL_DOMAINS = [
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
];
