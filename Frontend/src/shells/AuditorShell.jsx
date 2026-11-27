import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { FolderKanban, LogOut, Repeat2, Shield, ShieldAlert } from 'lucide-react';
import { Avatar, Badge, Banner, Button, EmptyState } from '@/components/common';
import { DemoRoleSwitcherModal } from '@/components/common/DemoRoleSwitcherModal';
import { APP_NAME, EDGE_CASE_MESSAGES, USE_MOCK_API } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePageViewLogger } from '@/hooks/usePageViewLogger';
import { cn, formatExpiry, isExpired } from '@/utils';

/**
 * Isolated Auditor Shell (§5 & §5.7).
 * Fixed left inspection sidebar + audit log & read-only projects; logs every page view automatically.
 */
export function AuditorShell() {
  const { user, logout } = useAuth();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const expired = isExpired(user?.expiresAt);

  usePageViewLogger(!expired);

  const navItems = [
    { label: 'Audit Log', to: '/audit-log', icon: Shield },
    { label: 'Projects (Read-Only)', to: '/auditor/projects', icon: FolderKanban },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <aside
        aria-label="Auditor sidebar"
        className="hidden md:fixed md:inset-y-0 md:left-0 md:z-[var(--z-dropdown)] md:flex md:w-[var(--spacing-sidebar)] md:flex-col md:border-r md:border-[var(--color-border)] md:bg-[var(--color-surface)]"
      >
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--color-border)] px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold text-white shadow-[var(--shadow-xs)]">
            PQ
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-text)]">{APP_NAME} Audit</p>
            <p className="text-xs text-[var(--color-text-muted)]">Inspection mode</p>
          </div>
        </div>
        <nav aria-label="Auditor navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-text)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
                  )
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col md:pl-[var(--spacing-sidebar)]">
        <header className="sticky top-0 z-[var(--z-sticky)] flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Badge tone={expired ? 'danger' : 'info'}>
              Auditor window: {formatExpiry(user?.expiresAt)}
            </Badge>
            <span className="hidden text-xs text-[var(--color-text-muted)] sm:inline">
              Every page view is recorded in the immutable audit log (§5.7).
            </span>
          </div>

          <div className="flex items-center gap-2">
            {USE_MOCK_API ? (
              <Button variant="secondary" size="sm" onClick={() => setSwitcherOpen(true)}>
                <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                Switch role
              </Button>
            ) : null}
            <Avatar name={user?.name} size="sm" />
            <Button variant="ghost" size="sm" onClick={() => logout()} aria-label="Sign out">
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 p-4 sm:p-6">
          {expired ? (
            <EmptyState
              icon={ShieldAlert}
              title={EDGE_CASE_MESSAGES.AUDITOR_EXPIRED}
              description="Your 30-day audit inspection window has ended."
            />
          ) : (
            <>
              <Banner variant="info" title="Read-only audit session active">
                Inspection access covers in-scope projects and organisation governance events.
              </Banner>
              <Outlet />
            </>
          )}
        </main>
      </div>

      <DemoRoleSwitcherModal open={switcherOpen} onClose={() => setSwitcherOpen(false)} />
    </div>
  );
}
