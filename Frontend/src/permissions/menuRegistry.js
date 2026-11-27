/**
 * Single-source menu registries matching info.md §5.3 ("Left menu items").
 * Items whose permission key fails are omitted from rendering (never greyed out).
 */

export const ORG_MENU = [
  { id: 'home', label: 'Home', icon: 'Home', route: '/home', group: 'Workspace', permission: null },
  { id: 'my-work', label: 'My Work', icon: 'CheckSquare', route: '/my-work', group: 'Workspace', permission: 'nav.org.myWork' },
  { id: 'portfolio', label: 'Portfolio', icon: 'Layers', route: '/portfolio', group: 'Workspace', permission: 'nav.org.portfolio' },
  { id: 'projects', label: 'Projects', icon: 'FolderKanban', route: '/projects', group: 'Workspace', permission: 'nav.org.projects' },
  { id: 'people', label: 'People', icon: 'Users', route: '/admin/people', group: 'Operations', permission: 'nav.org.people' },
  { id: 'resources', label: 'Resources', icon: 'CalendarRange', route: '/resources', group: 'Operations', permission: 'nav.org.resources' },
  { id: 'finance', label: 'Finance', icon: 'CircleDollarSign', route: '/finance', group: 'Operations', permission: 'nav.org.finance' },
  { id: 'reports', label: 'Reports', icon: 'BarChart3', route: '/reports', group: 'Operations', permission: 'nav.org.reports' },
  { id: 'ai-agents', label: 'AI Agents', icon: 'Bot', route: '/ai-agents', group: 'Operations', permission: 'nav.org.aiAgents' },
  { id: 'timesheet', label: 'Timesheet', icon: 'Clock', route: '/timesheet', group: 'Workspace', permission: 'nav.org.timesheet' },
  { id: 'admin', label: 'Admin', icon: 'Settings2', route: '/admin/roles', group: 'Governance', permission: 'nav.org.admin' },
  { id: 'billing', label: 'Billing', icon: 'CreditCard', route: '/billing', group: 'Governance', permission: 'billing.manage', disallowReadOnlyNav: true },
];

export const PROJECT_MENU = [
  { id: 'overview', label: 'Overview', route: 'overview', permission: 'project.overview.view' },
  { id: 'board', label: 'Board', route: 'board', permission: 'story.view' },
  { id: 'backlog', label: 'Backlog', route: 'backlog', permission: 'nav.project.backlog' },
  { id: 'sprints', label: 'Sprints', route: 'sprints', permission: 'sprint.manage', requireWriteNav: true },
  { id: 'releases', label: 'Releases', route: 'releases', permission: 'nav.project.releases' },
  { id: 'my-tasks', label: 'My Tasks', route: 'my-tasks', permission: 'nav.project.myTasks' },
  { id: 'timeline', label: 'Timeline', route: 'timeline', permission: 'nav.project.timeline' },
  { id: 'tests', label: 'Tests', route: 'tests', permission: 'nav.project.tests' },
  { id: 'bugs', label: 'Bugs', route: 'bugs', permission: 'nav.project.bugs' },
  { id: 'files', label: 'Files', route: 'files', permission: 'nav.project.files' },
  { id: 'time', label: 'Time', route: 'time', permission: 'nav.project.time' },
  { id: 'budget', label: 'Budget', route: 'budget', permission: 'nav.project.budget' },
  { id: 'client-portal', label: 'Client Portal', route: 'client-portal', permission: 'client.portal.configure' },
  { id: 'reports', label: 'Reports', route: 'reports', permission: 'nav.project.reports' },
  { id: 'ai-agents', label: 'AI Agents', route: 'ai-agents', permission: 'nav.project.aiAgents' },
  { id: 'members', label: 'Members', route: 'settings/members', permission: 'project.members.manage' },
  { id: 'settings', label: 'Settings', route: 'settings', permission: 'project.settings.edit' },
];
