import { useQuery } from '@tanstack/react-query';
import { PERMISSION_POLL_INTERVAL_MS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { fetchMyPermissions } from '@/services/permissionService';

/**
 * Server-state permission cache backed by TanStack Query (§9 / R02 & R03).
 * Polls every 45s (inside the 60s SLA) and refetches immediately on focus, reconnect, and project switch.
 */
export function usePermissionCache(projectId = null) {
  const { user, previewRoleId } = useAuth();

  return useQuery({
    queryKey: ['permissions', user?.id ?? null, projectId ?? null, previewRoleId ?? null],
    queryFn: () => fetchMyPermissions({ projectId, previewRoleId }),
    enabled: Boolean(user?.id),
    refetchInterval: PERMISSION_POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: 0,
    retry: (failureCount, error) => {
      if (error?.status === 401 || error?.status === 403 || error?.status === 404) return false;
      return failureCount < 1;
    },
  });
}
