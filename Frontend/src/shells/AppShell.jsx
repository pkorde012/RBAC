import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SideNav, TopBar } from '@/components/layout';
import { ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/permissions';
import { cn } from '@/utils';

export function AppShell() {
  const { user, hydrateSession } = useAuth();
  const { effectiveOrgRole, isPreviewMode } = usePermissions();
  const [collapsed, setCollapsed] = useState(
    () => window.localStorage.getItem('planiq_sidebar_collapsed') === 'true'
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  // R02: If the 45s poll detects our orgRole changed mid-session, sync profile smoothly
  useEffect(() => {
    if (!isPreviewMode && user?.orgRole && effectiveOrgRole && effectiveOrgRole !== user.orgRole) {
      toast(`Permissions updated: role is now ${ROLE_LABELS[effectiveOrgRole] || effectiveOrgRole}`, {
        id: 'role-changed-r02',
      });
      hydrateSession();
    }
  }, [effectiveOrgRole, isPreviewMode, user?.orgRole, hydrateSession]);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem('planiq_sidebar_collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-brand)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <SideNav
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Right workspace column offset to match fixed SideNav width */}
      <div
        className={cn(
          'flex min-h-screen min-w-0 flex-col transition-[padding] duration-150',
          collapsed ? 'lg:pl-[var(--spacing-rail)]' : 'lg:pl-[var(--spacing-sidebar)]'
        )}
      >
        <TopBar onOpenMobileNav={() => setMobileOpen(true)} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-[var(--container-app)] flex-1 p-4 sm:p-6"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
