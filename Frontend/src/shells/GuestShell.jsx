import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Clock, LogOut, Repeat2, ShieldAlert } from 'lucide-react';
import { Avatar, Badge, Button, EmptyState } from '@/components/common';
import { DemoRoleSwitcherModal } from '@/components/common/DemoRoleSwitcherModal';
import { APP_NAME, EDGE_CASE_MESSAGES, USE_MOCK_API } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { formatExpiry, isExpired } from '@/utils';

/**
 * Isolated Guest Collaborator Shell (§5 & §5.7).
 * Shows My Tasks only; locks cleanly into an "Access expired" screen after invite expiry.
 */
export function GuestShell() {
  const { user, logout } = useAuth();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const expired = isExpired(user?.expiresAt);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <header className="sticky top-0 z-[var(--z-sticky)] border-b border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold text-white">
              PQ
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-text)]">{APP_NAME} Guest</p>
              <p className="text-xs text-[var(--color-text-muted)]">My shared tasks only</p>
            </div>
            <Badge tone={expired ? 'danger' : 'warning'}>
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatExpiry(user?.expiresAt)}
            </Badge>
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
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
        {expired ? (
          <EmptyState
            icon={ShieldAlert}
            title={EDGE_CASE_MESSAGES.GUEST_EXPIRED}
            description="Your time-boxed guest collaborator access has ended. Any hours you logged remain preserved under your name with an expired-guest attribution. Contact the Project Manager if you need an extension."
            action={
              USE_MOCK_API ? (
                <Button variant="secondary" onClick={() => setSwitcherOpen(true)}>
                  Open sandbox controls
                </Button>
              ) : null
            }
          />
        ) : (
          <Outlet />
        )}
      </main>

      <DemoRoleSwitcherModal open={switcherOpen} onClose={() => setSwitcherOpen(false)} />
    </div>
  );
}
