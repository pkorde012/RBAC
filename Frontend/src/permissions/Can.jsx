import { usePermissions } from './usePermissions';

/**
 * Declarative permission gate (§5.10 step 8 & §5.3 hide-not-grey rule).
 * Renders nothing (or fallback) when denied — never renders a disabled button.
 */
export function Can({ permission, resource, children, fallback = null, projectId }) {
  const { can, isLoading } = usePermissions(projectId);

  if (isLoading) return fallback;
  return can(permission, resource) ? children : fallback;
}
