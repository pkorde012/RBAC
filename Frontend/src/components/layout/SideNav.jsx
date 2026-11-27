import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  CalendarRange,
  CheckSquare,
  CircleDollarSign,
  Clock,
  CreditCard,
  FolderKanban,
  Home,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Users,
  X,
} from 'lucide-react';
import { APP_NAME, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { ORG_MENU, usePermissions } from '@/permissions';
import { cn } from '@/utils';

const ICONS = {
  Home,
  CheckSquare,
  Layers,
  FolderKanban,
  Users,
  CalendarRange,
  CircleDollarSign,
  BarChart3,
  Bot,
  Clock,
  Settings2,
  CreditCard,
};

export function SideNav({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { org } = useAuth();
  const { can, getScope, effectiveOrgRole, planTier } = usePermissions();

  // Strictly omit denied menu items (§5.3: hidden, never greyed out)
  const visibleItems = ORG_MENU.filter((item) => {
    if (!item.permission) return true;
    if (!can(item.permission)) return false;
    if (item.disallowReadOnlyNav && getScope(item.permission) === 'read') return false;
    return true;
  });

  const navContent = (isCompact) => (
    <div className="flex h-full flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]">
      {/* Pinned Top Brand Header */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-[var(--color-border)] px-3.5',
          isCompact ? 'justify-center px-0' : 'justify-between'
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold tracking-tight text-[var(--color-on-brand)] shadow-[var(--shadow-xs)]">
            PQ
          </div>
          {!isCompact ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-[var(--color-text)]">
                {APP_NAME}
              </p>
              <p className="truncate text-xs text-[var(--color-text-muted)]">
                {org?.name || 'Workspace'}
              </p>
            </div>
          ) : null}
        </div>
        {mobileOpen ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Scrollable Inner Navigation (scrollbar hidden via global CSS, wheel/touch intact) */}
      <nav
        aria-label="Organisation navigation"
        className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-2.5 py-3"
      >
        {visibleItems.map((item) => {
          const Icon = ICONS[item.icon] || Home;
          return (
            <NavLink
              key={item.id}
              to={item.route}
              onClick={onCloseMobile}
              title={isCompact ? item.label : undefined}
              aria-label={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'group relative flex h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-sm font-medium transition-colors duration-150',
                  isCompact && 'justify-center px-0',
                  isActive
                    ? 'bg-[var(--color-brand-subtle)] font-semibold text-[var(--color-brand-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && !isCompact ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-r bg-[var(--color-brand)]"
                    />
                  ) : null}
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0 transition-colors',
                      isActive
                        ? 'text-[var(--color-brand)]'
                        : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-text)]'
                    )}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {!isCompact ? <span className="truncate">{item.label}</span> : null}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Pinned Bottom Role Summary + Collapse Control */}
      <div className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-2.5">
        {!isCompact && effectiveOrgRole ? (
          <div className="mb-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-[var(--color-text)]">
                {ROLE_LABELS[effectiveOrgRole] || effectiveOrgRole}
              </span>
              <span className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--color-brand-subtle)] px-1.5 py-0.5 text-xs font-medium capitalize text-[var(--color-brand-text)]">
                {planTier}
              </span>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar to app rail'}
          className={cn(
            'hidden h-8 w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] lg:flex',
            isCompact && 'justify-center px-0'
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed desktop sidebar — remains anchored regardless of main content scroll */}
      <aside
        aria-label="Primary sidebar"
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-[var(--z-dropdown)] lg:block lg:transition-[width] lg:duration-150',
          collapsed ? 'lg:w-[var(--spacing-rail)]' : 'lg:w-[var(--spacing-sidebar)]'
        )}
      >
        {navContent(collapsed)}
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-[var(--z-dialog)] flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 shadow-[var(--shadow-md)]">
            {navContent(false)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
