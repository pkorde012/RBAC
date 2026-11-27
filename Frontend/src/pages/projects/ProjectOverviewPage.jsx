import { Link, useParams } from 'react-router-dom';
import { Dashboard } from '@/components/dashboard';
import { Button } from '@/components/common';
import { ROLE_LABELS } from '@/constants';
import { useCurrentProject } from '@/hooks/useCurrentProject';
import { Can, PROJECT_DASHBOARD_REGISTRY, usePermissions } from '@/permissions';

/**
 * P2-05: Role-based Project Overview Dashboard (/projects/:id/overview).
 */
export function ProjectOverviewPage() {
  const { id: projectId } = useParams();
  const { project } = useCurrentProject();
  const { effectiveProjectRole } = usePermissions(projectId);

  const dashboardRole = PROJECT_DASHBOARD_REGISTRY[effectiveProjectRole]
    ? effectiveProjectRole
    : 'viewer';

  return (
    <Dashboard
      registry={PROJECT_DASHBOARD_REGISTRY}
      roleKey={dashboardRole}
      context="project"
      projectId={projectId}
      title={`${project?.name || 'Project'} overview`}
      subtitle={`Viewing as ${ROLE_LABELS[effectiveProjectRole] || 'Project Viewer'}`}
      primaryAction={
        <Can permission="project.members.manage">
          <Link to={`/projects/${projectId}/access-requests`}>
            <Button variant="secondary" size="sm">
              Project access requests
            </Button>
          </Link>
        </Can>
      }
    />
  );
}
