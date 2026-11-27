import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchProjectDetail } from '@/services';
import { useAuth } from '@/hooks/useAuth';
import { ProjectContext } from './projectContextObject';

export function ProjectProvider({ projectId, children }) {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ['project', projectId, user?.id],
    queryFn: () => fetchProjectDetail(projectId),
    enabled: Boolean(projectId && user?.id),
    retry: false,
  });

  const value = useMemo(
    () => ({
      projectId,
      project: query.data?.project ?? null,
      myProjectRole: query.data?.myProjectRole ?? null,
      hasZeroPm: Boolean(query.data?.project?.hasZeroPm),
      wasRemovedFromProject: Boolean(query.error?.data?.removedFromProject),
      isLoading: query.isLoading,
      error: query.error,
      refetch: query.refetch,
    }),
    [projectId, query.data, query.isLoading, query.error, query.refetch]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}
