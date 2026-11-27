import { useEffect } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Banner, PageSkeleton } from '@/components/common';
import { RagBadge } from '@/components/dashboard/WidgetPrimitives';
import { ProjectSubNav } from '@/components/layout';
import { EDGE_CASE_MESSAGES, ROLE_LABELS } from '@/constants';
import { ProjectProvider } from '@/context';
import { useCurrentProject } from '@/hooks';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { usePermissions } from '@/permissions';

function ProjectShellContent() {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { project, myProjectRole, hasZeroPm, wasRemovedFromProject, isLoading, error } =
    useCurrentProject();
  const { isLoading: permsLoading } = usePermissions(projectId);

  useEffect(() => {
    if (projectId) {
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
    }
  }, [projectId, queryClient]);

  // R04: User was removed from this project -> show message and redirect to /projects
  useEffect(() => {
    if (wasRemovedFromProject) {
      toast.error(EDGE_CASE_MESSAGES.R04_REMOVED_FROM_PROJECT, { id: `removed-${projectId}` });
      navigate('/projects', { replace: true });
    }
  }, [wasRemovedFromProject, projectId, navigate]);

  if (isLoading || permsLoading) {
    return <PageSkeleton />;
  }

  // R07: 404 for nonexistent or unauthorized project (never reveals existence)
  if (error?.status === 404 || !project) {
    return <NotFoundPage projectId={projectId} />;
  }

  return (
    <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
      {hasZeroPm ? (
        <Banner
          variant="warning"
          title="Project governance alert (R05)"
          className="rounded-none border-x-0 border-t-0"
        >
          {EDGE_CASE_MESSAGES.R05_NO_PM_BANNER}
        </Banner>
      ) : null}

      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 pt-4 pb-3 shadow-[var(--shadow-xs)] sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-text)]">
              {project.code}
            </span>
            <span className="text-base font-semibold tracking-tight text-[var(--color-text)]">
              {project.name}
            </span>
            <RagBadge rag={project.rag} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <Badge tone="neutral">{project.portfolio}</Badge>
            <Badge tone="neutral">{project.methodology}</Badge>
            {myProjectRole ? (
              <Badge tone="brand">Project role: {ROLE_LABELS[myProjectRole] || myProjectRole}</Badge>
            ) : null}
          </div>
        </div>
      </div>

      <ProjectSubNav projectId={projectId} />

      <div className="p-4 sm:p-6">
        <Outlet />
      </div>
    </div>
  );
}

export function ProjectShell() {
  const { id } = useParams();
  return (
    <ProjectProvider projectId={id}>
      <ProjectShellContent />
    </ProjectProvider>
  );
}
