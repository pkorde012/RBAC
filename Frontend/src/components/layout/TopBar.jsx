import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { useQuery } from '@tanstack/react-query';
import { Bell, ChevronDown, ChevronRight, Eye, LogOut, Menu as MenuIcon, Repeat2, ShieldCheck } from 'lucide-react';
import { Avatar, Badge, Banner, Button, SearchInput } from '@/components/common';
import { DemoRoleSwitcherModal } from '@/components/common/DemoRoleSwitcherModal';
import { NotificationPanel } from '@/components/notifications/NotificationPanel';
import { EDGE_CASE_MESSAGES, ROLE_LABELS, USE_MOCK_API } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/permissions';
import { globalServerSearch } from '@/services';

const ROUTE_TITLES = {
  home: 'Home',
  'my-work': 'My Work',
  portfolio: 'Portfolio',
  projects: 'Projects',
  people: 'People',
  resources: 'Resources',
  finance: 'Finance',
  reports: 'Reports',
  'ai-agents': 'AI Agents',
  timesheet: 'Timesheet',
  billing: 'Billing',
  admin: 'Admin',
  roles: 'Roles',
  'access-requests': 'Access requests',
  profile: 'Profile',
  access: 'My access',
};

export function TopBar({ onOpenMobileNav, showMenuButton = true }) {
  const { user, previewRole, isPreviewMode, exitPreviewMode, logout } = useAuth();
  const { planTier, planRestrictedFeatures } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  const searchWrapRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // Keyboard shortcut Ctrl+K / Cmd+K focuses global server search
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const input = searchWrapRef.current?.querySelector('input');
        input?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // R13: Global search hits server endpoint only (never searches unfiltered local cache)
  const searchResultsQuery = useQuery({
    queryKey: ['global-search', searchQuery, user?.id],
    queryFn: () => globalServerSearch(searchQuery),
    enabled: Boolean(searchQuery.trim().length >= 2 && user?.id),
  });

  const results = searchResultsQuery.data?.results || [];
  const pathSegments = location.pathname.split('/').filter(Boolean).slice(0, 2);

  return (
    <div className="sticky top-0 z-[var(--z-sticky)] bg-[var(--color-surface)]">
      {isPreviewMode ? (
        <Banner
          variant="preview"
          className="rounded-none border-x-0 border-t-0"
          title={`Previewing as ${previewRole?.name || 'Role'} (read-only mode)`}
          action={
            <Button size="sm" variant="secondary" onClick={exitPreviewMode}>
              Exit preview
            </Button>
          }
        >
          Changes and mutations are disabled while previewing permissions.
        </Banner>
      ) : null}

      {planTier === 'starter' && planRestrictedFeatures.length > 0 ? (
        <Banner
          variant="warning"
          className="rounded-none border-x-0 border-t-0"
          title="Starter plan capability limit active"
        >
          {EDGE_CASE_MESSAGES.R08_PLAN_DOWNGRADE}
        </Banner>
      ) : null}

      <header className="flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {showMenuButton ? (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] lg:hidden"
            >
              <MenuIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-sm xl:flex">
            {pathSegments.map((seg, idx) => {
              const label = ROUTE_TITLES[seg] || seg;
              const isLast = idx === pathSegments.length - 1;
              return (
                <span key={`${seg}-${idx}`} className="flex items-center gap-1">
                  {idx > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
                  ) : null}
                  <span
                    className={
                      isLast
                        ? 'font-medium text-[var(--color-text)]'
                        : 'text-[var(--color-text-muted)]'
                    }
                  >
                    {label}
                  </span>
                </span>
              );
            })}
          </nav>

          <div ref={searchWrapRef} className="relative w-full max-w-sm">
            <SearchInput
              key={user?.id || 'anon'}
              value={searchQuery}
              onChange={setSearchQuery}
              label="Search accessible projects and stories"
              placeholder="Search projects & stories (Ctrl+K)..."
            />
            {searchQuery.trim().length >= 2 ? (
              <div className="absolute right-0 left-0 z-[var(--z-dropdown)] mt-1.5 max-h-80 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-md)]">
                {searchResultsQuery.isLoading ? (
                  <p className="px-3 py-2 text-xs text-[var(--color-text-muted)]">Searching server...</p>
                ) : results.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-[var(--color-text-muted)]">
                    No matching accessible items found.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-border)]">
                    {results.map((r) => (
                      <li key={`${r.type}-${r.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            navigate(r.route);
                          }}
                          className="flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-left hover:bg-[var(--color-surface-muted)]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--color-text)]">
                              {r.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)]">{r.subtitle}</p>
                          </div>
                          <Badge tone="neutral">{r.type}</Badge>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {USE_MOCK_API ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSwitcherOpen(true)}
              title="Switch across all 16 PLAN IQ roles"
            >
              <Repeat2 className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
              <span className="hidden sm:inline text-[var(--color-text-secondary)]">Role:</span>
              <span className="font-semibold text-[var(--color-brand-text)]">
                {ROLE_LABELS[user?.orgRole] || user?.orgRole}
              </span>
            </Button>
          ) : null}

          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            aria-label="Open notifications"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </button>

          <Menu as="div" className="relative">
            <MenuButton className="flex h-9 items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-left transition-colors hover:bg-[var(--color-surface-muted)]">
              <Avatar name={user?.name} size="sm" />
              <span className="hidden max-w-36 truncate text-sm font-medium text-[var(--color-text)] md:inline">
                {user?.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
            </MenuButton>

            <MenuItems
              anchor="bottom end"
              className="z-[var(--z-dropdown)] mt-1.5 w-60 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-md)] outline-none"
            >
              <div className="border-b border-[var(--color-border)] px-3 py-2">
                <p className="truncate text-sm font-semibold text-[var(--color-text)]">{user?.name}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email}</p>
              </div>
              {!['client', 'guest', 'auditor'].includes(user?.orgRole) ? (
                <MenuItem>
                  {({ focus }) => (
                    <Link
                      to="/profile/access"
                      className={`mt-1 flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm ${
                        focus ? 'bg-[var(--color-surface-muted)]' : ''
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
                      My access
                    </Link>
                  )}
                </MenuItem>
              ) : null}
              {isPreviewMode ? (
                <MenuItem>
                  {({ focus }) => (
                    <button
                      type="button"
                      onClick={exitPreviewMode}
                      className={`flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm ${
                        focus ? 'bg-[var(--color-surface-muted)]' : ''
                      }`}
                    >
                      <Eye className="h-4 w-4 text-[var(--color-text-secondary)]" aria-hidden="true" />
                      Exit role preview
                    </button>
                  )}
                </MenuItem>
              ) : null}
              <MenuItem>
                {({ focus }) => (
                  <button
                    type="button"
                    onClick={() => logout()}
                    className={`flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-left text-sm text-[var(--color-danger)] ${
                      focus ? 'bg-[var(--color-danger-bg)]' : ''
                    }`}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                )}
              </MenuItem>
            </MenuItems>
          </Menu>
        </div>
      </header>

      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      <DemoRoleSwitcherModal open={switcherOpen} onClose={() => setSwitcherOpen(false)} />
    </div>
  );
}
