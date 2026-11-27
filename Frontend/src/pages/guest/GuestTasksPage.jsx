import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, PageSkeleton } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { Can } from '@/permissions';
import { fetchProjectWork, updateProjectStory } from '@/services';

export function GuestTasksPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['guest-tasks', user?.id],
    queryFn: () => fetchProjectWork('proj-core'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ storyId, status }) => updateProjectStory('proj-core', storyId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guest-tasks'] });
      toast.success('Shared task status updated');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const sharedTasks = query.data?.stories || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Shared tasks</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Showing only tasks explicitly shared with your Guest Collaborator account (§5.7). Project directory, budgets, and other tasks remain hidden.
        </p>
      </div>

      <div className="space-y-3">
        {sharedTasks.map((t) => (
          <div
            key={t.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--color-text)]">
                {t.code} — {t.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{t.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <Can permission="time.log" projectId="proj-core">
                <Badge tone="neutral">My hours: {t.hoursTotal ?? 0}h</Badge>
              </Can>
              <select
                aria-label={`Status for ${t.code}`}
                value={t.status}
                onChange={(e) => statusMutation.mutate({ storyId: t.id, status: e.target.value })}
                className="h-8 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 text-xs"
              >
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="ready_for_review">Ready for review</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
