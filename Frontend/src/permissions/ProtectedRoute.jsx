import { useParams } from 'react-router-dom';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { usePermissions } from './usePermissions';

/**
 * Page-level permission guard (§2 & R07).
 * Denied routes render the identical 404 NotFoundPage rather than 403 or login redirects,
 * preventing record existence leaks.
 */
export function ProtectedRoute({ permission, requireRead = false, projectId, children }) {
  const params = useParams();
  const resolvedProjectId = projectId ?? params.projectId ?? params.id ?? null;
  const { can, getScope, isLoading, error } = usePermissions(resolvedProjectId);

  if (isLoading) {
    return <PageSkeleton />;
  }

  // R07: API returning 404 for unknown/inaccessible projectId renders identical NotFoundPage
  if (error?.status === 404) {
    return <NotFoundPage projectId={resolvedProjectId} />;
  }

  if (permission === null) {
    return children;
  }

  if (Array.isArray(permission)) {
    const allowedAny = permission.some((key) => can(key));
    if (!allowedAny) {
      return <NotFoundPage projectId={resolvedProjectId} />;
    }
    return children;
  }

  if (!can(permission)) {
    return <NotFoundPage projectId={resolvedProjectId} />;
  }

  if (!requireRead && getScope(permission) === 'none') {
    return <NotFoundPage projectId={resolvedProjectId} />;
  }

  return children;
}
