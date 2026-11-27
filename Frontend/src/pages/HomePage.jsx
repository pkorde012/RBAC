import { Link } from 'react-router-dom';
import { Dashboard } from '@/components/dashboard';
import { Button } from '@/components/common';
import { ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, ORG_DASHBOARD_REGISTRY, usePermissions } from '@/permissions';

/**
 * P2-05: Role-based Home Dashboard (/home).
 */
export function HomePage() {
  const { org } = useAuth();
  const { effectiveOrgRole } = usePermissions();

  return (
    <Dashboard
      registry={ORG_DASHBOARD_REGISTRY}
      roleKey={effectiveOrgRole}
      context="org"
      title={`${ROLE_LABELS[effectiveOrgRole] || effectiveOrgRole} workspace`}
      subtitle={`${org?.name || 'PLAN IQ'} · Widgets and metrics match §5.3 for your organisation role`}
      primaryAction={
        <Can permission="roles.assign.org">
          <Link to="/admin/access-requests">
            <Button variant="secondary" size="sm">
              Access requests inbox
            </Button>
          </Link>
        </Can>
      }
    />
  );
}
