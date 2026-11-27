import { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { PageSkeleton } from '@/components/common';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProtectedRoute } from '@/permissions';
import { ShellRouter } from '@/shells';
import * as Pages from './lazyPages';

/**
 * Helper ensuring every route declares an explicit permission key or permission={null} (§10).
 */
function guard(permission, element, requireRead = false) {
  return (
    <ProtectedRoute permission={permission} requireRead={requireRead}>
      <Suspense fallback={<PageSkeleton />}>{element}</Suspense>
    </ProtectedRoute>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<PageSkeleton />}>
        <Pages.LandingPage />
      </Suspense>
    ),
  },
  {
    path: '/login',
    element: (
      <Suspense fallback={<PageSkeleton />}>
        <Pages.LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/accept-invite/:token',
    element: (
      <Suspense fallback={<PageSkeleton />}>
        <Pages.AcceptInvitePage />
      </Suspense>
    ),
  },

  // Internal User Shell
  {
    element: <ShellRouter requiredAccountType="internal" />,
    children: [
      { path: 'home', element: guard(null, <Pages.HomePage />) },
      { path: 'my-work', element: guard(null, <Pages.MyWorkPage />) },
      { path: 'portfolio', element: guard('portfolio.view', <Pages.PortfolioPage />, true) },
      { path: 'projects', element: guard(null, <Pages.ProjectListPage />) },
      { path: 'people', element: guard('people.directory.view', <Pages.PeoplePage />, true) },
      { path: 'resources', element: guard('resources.view', <Pages.ResourcesPage />, true) },
      { path: 'finance', element: guard('rates.view', <Pages.FinancePage />, true) },
      { path: 'reports', element: guard('reports.portfolio', <Pages.ReportsPage />, true) },
      {
        path: 'ai-agents',
        element: guard(['ai.org.policy', 'nav.org.aiAgents'], <Pages.OrgAiAgentsPage />, true),
      },
      { path: 'timesheet', element: guard('time.log', <Pages.TimesheetPage />, true) },
      { path: 'billing', element: guard('billing.manage', <Pages.BillingPage />, true) },
      { path: 'profile/access', element: guard(null, <Pages.MyAccessPage />) },

      { path: 'admin', element: guard('roles.assign.org', <Pages.AdminConsolePage />) },
      { path: 'admin/people', element: guard('people.directory.view', <Pages.PeoplePage />, true) },
      { path: 'admin/roles', element: guard('roles.assign.org', <Pages.RolesPage />) },
      {
        path: 'admin/access-requests',
        element: guard('roles.assign.org', <Pages.AccessRequestsPage />),
      },

      // Project Shell (nested)
      {
        path: 'projects/:id',
        element: (
          <Suspense fallback={<PageSkeleton />}>
            <Pages.ProjectShell />
          </Suspense>
        ),
        children: [
          { index: true, element: <Navigate to="overview" replace /> },
          {
            path: 'overview',
            element: guard('project.overview.view', <Pages.ProjectOverviewPage />),
          },
          { path: 'board', element: guard('story.view', <Pages.BoardPage />, true) },
          { path: 'backlog', element: guard('story.view', <Pages.BacklogPage />, true) },
          { path: 'sprints', element: guard('sprint.manage', <Pages.SprintsPage />, true) },
          { path: 'releases', element: guard('release.manage', <Pages.ReleasesPage />) },
          { path: 'my-tasks', element: guard('story.view', <Pages.MyTasksPage />, true) },
          { path: 'timeline', element: guard('project.overview.view', <Pages.TimelinePage />) },
          { path: 'tests', element: guard('test.manage', <Pages.TestsPage />, true) },
          { path: 'bugs', element: guard('bug.manage', <Pages.BugsPage />, true) },
          { path: 'files', element: guard('story.view', <Pages.FilesPage />, true) },
          {
            path: 'time',
            element: guard(['time.log', 'time.view.project'], <Pages.TimePage />, true),
          },
          { path: 'budget', element: guard('budget.view.project', <Pages.BudgetPage />, true) },
          {
            path: 'client-portal',
            element: guard('client.portal.configure', <Pages.ClientPortalConfigPage />),
          },
          {
            path: 'reports',
            element: guard(
              ['status.report.publish', 'project.overview.view'],
              <Pages.ProjectReportsPage />,
              true
            ),
          },
          {
            path: 'ai-agents',
            element: guard(
              ['ai.autonomy.set', 'ai.action.approve', 'ai.log.view'],
              <Pages.ProjectAiAgentsPage />,
              true
            ),
          },
          { path: 'settings', element: guard('project.settings.edit', <Pages.SettingsPage />) },
          {
            path: 'settings/members',
            element: guard('project.members.manage', <Pages.ProjectMembersPage />),
          },
          {
            path: 'access-requests',
            element: guard(
              'project.members.manage',
              <Pages.AccessRequestsPage scopeProjectOnly />
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },

  // Client Portal Shell (isolated)
  {
    path: '/portal/:projectId',
    element: <ShellRouter requiredAccountType="client" />,
    children: [
      { index: true, element: guard(null, <Pages.ClientHomePage />) },
      { path: 'milestones', element: guard(null, <Pages.ClientMilestonesPage />) },
      { path: 'deliverables', element: guard(null, <Pages.ClientDeliverablesPage />) },
      { path: 'files', element: guard(null, <Pages.ClientFilesPage />) },
      { path: 'status', element: guard(null, <Pages.ClientStatusPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // Guest Shell (isolated)
  {
    path: '/my-tasks',
    element: <ShellRouter requiredAccountType="guest" />,
    children: [{ index: true, element: guard(null, <Pages.GuestTasksPage />) }],
  },

  // Auditor Shell (isolated)
  {
    path: '/audit-log',
    element: <ShellRouter requiredAccountType="auditor" />,
    children: [{ index: true, element: guard('audit.view', <Pages.AuditLogPage />, true) }],
  },
  {
    path: '/auditor',
    element: <ShellRouter requiredAccountType="auditor" />,
    children: [
      { path: 'projects', element: guard('portfolio.view', <Pages.AuditorProjectsPage />, true) },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);
