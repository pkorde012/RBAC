import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { fetchDashboardLayout, saveDashboardLayout } from '@/services';
import { useAuth } from './useAuth';

export function useDashboardLayout({ context = 'org', roleKey, projectId = null }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ['dashboard-layout', user?.id, context, roleKey, projectId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchDashboardLayout({ context, projectId }),
    enabled: Boolean(user?.id && roleKey),
    staleTime: 5 * 60_000,
  });

  const mutation = useMutation({
    mutationFn: (layoutPayload) =>
      saveDashboardLayout({
        context,
        roleKey,
        projectId,
        ...layoutPayload,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKey, data);
      toast.success('Dashboard layout saved', { id: 'dashboard-layout-saved' });
    },
    onError: (err) => {
      toast.error(err.message || 'Could not save dashboard layout');
    },
  });

  return {
    layout: query.data?.layout ?? null,
    isLoading: query.isLoading,
    saveLayout: mutation.mutate,
    isSaving: mutation.isPending,
  };
}
