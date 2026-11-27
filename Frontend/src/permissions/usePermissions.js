import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePermissionCache } from './usePermissionCache';

/**
 * Evaluates a permission key + optional resource scope against resolved server grants.
 * Mirrors the backend can(user, key, resource) function (§5.10).
 */
export function evaluatePermission(permissionsMap, user, key, resource) {
  if (key === null || key === undefined) return true;
  if (!permissionsMap || !user) return false;

  const grant = permissionsMap[key];
  if (!grant) return false;

  const scope = typeof grant === 'string' ? grant : grant.scope;
  if (!scope || scope === 'none') return false;

  if (scope === 'own') {
    if (!resource) return false;
    const isCreator = resource.createdBy === user.id;
    const isAssignee =
      Array.isArray(resource.assigneeIds) && resource.assigneeIds.includes(user.id);
    const isSelf = resource.userId === user.id || resource.id === user.id;
    return isCreator || isAssignee || isSelf;
  }

  if (scope === 'clientVisible') {
    if (!resource) return true;
    return Boolean(resource.clientVisible);
  }

  // 'all', 'project', 'read', 'appr', 'agg' are already resolved server-side for org + projectId
  return true;
}

export function usePermissions(explicitProjectId = undefined) {
  const params = useParams();
  const projectId = explicitProjectId !== undefined ? explicitProjectId : params.projectId || params.id || null;
  const { user, isPreviewMode } = useAuth();
  const query = usePermissionCache(projectId);

  const resolvedData = query.data;
  const permissionsMap = resolvedData?.permissions ?? null;

  const can = useCallback(
    (key, resource = undefined) => evaluatePermission(permissionsMap, user, key, resource),
    [permissionsMap, user]
  );

  const getScope = useCallback(
    (key) => {
      if (!permissionsMap || !key) return 'none';
      const grant = permissionsMap[key];
      if (!grant) return 'none';
      return typeof grant === 'string' ? grant : grant.scope || 'none';
    },
    [permissionsMap]
  );

  return {
    can,
    getScope,
    permissions: permissionsMap,
    effectiveOrgRole: resolvedData?.orgRole ?? user?.orgRole ?? null,
    effectiveProjectRole: resolvedData?.projectRole ?? null,
    planTier: resolvedData?.planTier ?? 'enterprise',
    planRestrictedFeatures: resolvedData?.planRestrictedFeatures ?? [],
    isLoading: Boolean(user?.id) && query.isLoading,
    isFetching: query.isFetching,
    isPreviewMode,
    error: query.error,
  };
}
