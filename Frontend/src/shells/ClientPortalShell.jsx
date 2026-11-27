import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LogOut, Repeat2 } from 'lucide-react';
import { Avatar, Badge, Button, PageSkeleton } from '@/components/common';
import { DemoRoleSwitcherModal } from '@/components/common/DemoRoleSwitcherModal';
import { APP_NAME, USE_MOCK_API } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { fetchMyAccess, fetchProjectDetail } from '@/services';
import { cn } from '@/utils';

/**
 * Isolated Client Portal Shell (§5 & §5.7).
 * Never imports internal SideNav, internal menus, or internal data hooks.
 */
export function ClientPortalShell() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const accessQuery = useQuery({
    queryKey: ['client-access', user?.id],
    queryFn: fetchMyAccess,
    enabled: Boolean(user?.id),
  });

  const projectQuery = useQuery({
    queryKey: ['portal-project', projectId, user?.id],
    queryFn: () => fetchProjectDetail(projectId),
    enabled: Boolean(projectId && user?.id),
    retry: false,
  });

  const invitedProjects = accessQuery.data?.projectRoles || [];
  const activeProjectId = projectId || invitedProjects[0]?.projectId;

  if (projectQuery.isLoading || accessQuery.isLoading) {
    return <PageSkeleton />;
  }

  if (projectId && projectQuery.error?.status === 404) {
    return <NotFoundPage />;
  }

  const project = projectQuery.data?.project;

  const tabs = [
    { label: 'Overview', to: `/portal/${activeProjectId}` },
    { label: 'Milestones', to: `/portal/${activeProjectId}/milestones` },
    { label: 'Deliverables', to: `/portal/${activeProjectId}/deliverables` },
    { label: 'Shared Files', to: `/portal/${activeProjectId}/files` },
    { label: 'Status & Requests', to: `/portal/${activeProjectId}/status` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#portal-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-brand)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold text-white">
              PQ
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-text)]">
                {project?.portalBranding?.accentLabel || `${APP_NAME} Client Portal`}
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {project?.portalBranding?.clientName || project?.name || 'Client Workspace'}
              </p>
            </div>
            <Badge tone="brand">Client Portal</Badge>
          </div>

          <div className="flex items-center gap-2">
            {invitedProjects.length > 1 ? (
              <div>
                <label htmlFor="client-project-picker" className="sr-only">
                  Switch invited project portal
                </label>
                <select
                  id="client-project-picker"
                  value={activeProjectId || ''}
                  onChange={(e) => navigate(`/portal/${e.target.value}`)}
                  className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-sm text-[var(--color-text)]"
                >
                  {invitedProjects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {USE_MOCK_API ? (
              <Button variant="secondary" size="sm" onClick={() => setSwitcherOpen(true)}>
                <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                Switch role
              </Button>
            ) : null}

            <div className="hidden items-center gap-2 border-l border-[var(--color-border)] pl-3 sm:flex">
              <Avatar name={user?.name} size="sm" />
              <span className="text-sm font-medium text-[var(--color-text)]">{user?.name}</span>
            </div>

            <Button variant="ghost" size="sm" onClick={() => logout()} aria-label="Sign out">
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {activeProjectId ? (
          <nav
            aria-label="Client portal navigation"
            className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 sm:px-6"
          >
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === `/portal/${activeProjectId}`}
                className={({ isActive }) =>
                  cn(
                    'border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap',
                    isActive
                      ? 'border-[var(--color-brand)] text-[var(--color-brand-text)]'
                      : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                  )
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>
        ) : null}
      </header>

      <main id="portal-main" className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
        <Outlet />
      </main>

      <DemoRoleSwitcherModal open={switcherOpen} onClose={() => setSwitcherOpen(false)} />
    </div>
  );
}
