import { Suspense, lazy } from 'react';
import { Navigate } from 'react-router-dom';
import { PageSkeleton } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';

// Code-split shells per account type so Client/Guest/Auditor never download internal app chunks (§5)
const AppShell = lazy(() => import('./AppShell').then((m) => ({ default: m.AppShell })));
const ClientPortalShell = lazy(() =>
  import('./ClientPortalShell').then((m) => ({ default: m.ClientPortalShell }))
);
const GuestShell = lazy(() => import('./GuestShell').then((m) => ({ default: m.GuestShell })));
const AuditorShell = lazy(() =>
  import('./AuditorShell').then((m) => ({ default: m.AuditorShell }))
);

/**
 * Top-level shell gate (§5).
 * Determines shell once from authenticated user's role type so external accounts never mount internal chrome.
 */
export function ShellRouter({ requiredAccountType = 'internal' }) {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <PageSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userType = ['client', 'guest', 'auditor'].includes(user.orgRole) ? user.orgRole : 'internal';

  if (userType !== requiredAccountType) {
    if (userType === 'client') return <Navigate to="/portal/proj-core" replace />;
    if (userType === 'guest') return <Navigate to="/my-tasks" replace />;
    if (userType === 'auditor') return <Navigate to="/audit-log" replace />;
    return <Navigate to="/home" replace />;
  }

  return (
    <Suspense fallback={<PageSkeleton />}>
      {userType === 'client' ? (
        <ClientPortalShell />
      ) : userType === 'guest' ? (
        <GuestShell />
      ) : userType === 'auditor' ? (
        <AuditorShell />
      ) : (
        <AppShell />
      )}
    </Suspense>
  );
}
