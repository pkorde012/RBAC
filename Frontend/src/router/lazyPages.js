import { lazy } from 'react';

export const LandingPage = lazy(() =>
  import('@/Landing/Landing').then((m) => ({ default: m.LandingPage }))
);
export const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
export const AcceptInvitePage = lazy(() =>
  import('@/pages/auth/AcceptInvitePage').then((m) => ({ default: m.AcceptInvitePage }))
);
export const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage }))
);
export const MyWorkPage = lazy(() =>
  import('@/pages/MyWorkPage').then((m) => ({ default: m.MyWorkPage }))
);
export const MyAccessPage = lazy(() =>
  import('@/pages/profile/MyAccessPage').then((m) => ({ default: m.MyAccessPage }))
);
export const PeoplePage = lazy(() =>
  import('@/pages/admin/PeoplePage').then((m) => ({ default: m.PeoplePage }))
);
export const RolesPage = lazy(() =>
  import('@/pages/admin/RolesPage').then((m) => ({ default: m.RolesPage }))
);
export const AccessRequestsPage = lazy(() =>
  import('@/pages/admin/AccessRequestsPage').then((m) => ({ default: m.AccessRequestsPage }))
);
export const ProjectShell = lazy(() =>
  import('@/shells/ProjectShell').then((m) => ({ default: m.ProjectShell }))
);
export const ProjectListPage = lazy(() =>
  import('@/pages/projects/ProjectListPage').then((m) => ({ default: m.ProjectListPage }))
);
export const ProjectOverviewPage = lazy(() =>
  import('@/pages/projects/ProjectOverviewPage').then((m) => ({ default: m.ProjectOverviewPage }))
);
export const ProjectMembersPage = lazy(() =>
  import('@/pages/projects/ProjectMembersPage').then((m) => ({ default: m.ProjectMembersPage }))
);
export const BoardPage = lazy(() =>
  import('@/pages/projects/BoardPage').then((m) => ({ default: m.BoardPage }))
);
export const BacklogPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.BacklogPage }))
);
export const SprintsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.SprintsPage }))
);
export const ReleasesPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.ReleasesPage }))
);
export const MyTasksPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.MyTasksPage }))
);
export const TimelinePage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.TimelinePage }))
);
export const TestsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.TestsPage }))
);
export const BugsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.BugsPage }))
);
export const FilesPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.FilesPage }))
);
export const TimePage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.TimePage }))
);
export const BudgetPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.BudgetPage }))
);
export const ClientPortalConfigPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.ClientPortalConfigPage }))
);
export const ProjectReportsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.ProjectReportsPage }))
);
export const ProjectAiAgentsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.ProjectAiAgentsPage }))
);
export const SettingsPage = lazy(() =>
  import('@/pages/projects/ProjectViewsPages').then((m) => ({ default: m.SettingsPage }))
);
export const PortfolioPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.PortfolioPage }))
);
export const ResourcesPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.ResourcesPage }))
);
export const FinancePage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.FinancePage }))
);
export const ReportsPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.ReportsPage }))
);
export const TimesheetPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.TimesheetPage }))
);
export const OrgAiAgentsPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.OrgAiAgentsPage }))
);
export const BillingPage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.BillingPage }))
);
export const AdminConsolePage = lazy(() =>
  import('@/pages/OrgModulesPages').then((m) => ({ default: m.AdminConsolePage }))
);
export const ClientHomePage = lazy(() =>
  import('@/pages/portal/ClientPortalPages').then((m) => ({ default: m.ClientHomePage }))
);
export const ClientMilestonesPage = lazy(() =>
  import('@/pages/portal/ClientPortalPages').then((m) => ({ default: m.ClientMilestonesPage }))
);
export const ClientDeliverablesPage = lazy(() =>
  import('@/pages/portal/ClientPortalPages').then((m) => ({ default: m.ClientDeliverablesPage }))
);
export const ClientFilesPage = lazy(() =>
  import('@/pages/portal/ClientPortalPages').then((m) => ({ default: m.ClientFilesPage }))
);
export const ClientStatusPage = lazy(() =>
  import('@/pages/portal/ClientPortalPages').then((m) => ({ default: m.ClientStatusPage }))
);
export const GuestTasksPage = lazy(() =>
  import('@/pages/guest/GuestTasksPage').then((m) => ({ default: m.GuestTasksPage }))
);
export const AuditLogPage = lazy(() =>
  import('@/pages/auditor/AuditorPages').then((m) => ({ default: m.AuditLogPage }))
);
export const AuditorProjectsPage = lazy(() =>
  import('@/pages/auditor/AuditorPages').then((m) => ({ default: m.AuditorProjectsPage }))
);
