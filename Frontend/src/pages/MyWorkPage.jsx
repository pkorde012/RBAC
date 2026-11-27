import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, PageSkeleton } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { createProjectStory, fetchDashboardWidgetsData } from '@/services';

export function MyWorkPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [privateTitle, setPrivateTitle] = useState('');

  const query = useQuery({
    queryKey: ['my-work-widgets', user?.id],
    queryFn: () => fetchDashboardWidgetsData({ context: 'org' }),
  });

  const createPrivateMutation = useMutation({
    mutationFn: () =>
      createProjectStory('proj-core', {
        title: privateTitle.trim(),
        isPrivate: true,
        status: 'todo',
      }),
    onSuccess: () => {
      setPrivateTitle('');
      queryClient.invalidateQueries({ queryKey: ['my-work-widgets'] });
      toast.success('Private personal task saved (§5.6 — hidden from Admin, PM & AI)');
    },
    onError: (err) => toast.error(err.message),
  });

  if (query.isLoading) return <PageSkeleton />;

  const tasks = query.data?.widgets?.myTasksToday?.tasks || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">My Work</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Personal assigned items and private tasks visible only to you (§5.6).
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (privateTitle.trim()) createPrivateMutation.mutate();
        }}
        className="flex flex-wrap gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
      >
        <label htmlFor="private-task-input" className="sr-only">
          Add private personal task
        </label>
        <input
          id="private-task-input"
          type="text"
          value={privateTitle}
          onChange={(e) => setPrivateTitle(e.target.value)}
          placeholder="Add a private task (excluded from team views & AI agents)..."
          className="h-9 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
        />
        <Button type="submit" disabled={!privateTitle.trim() || createPrivateMutation.isPending}>
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Add private task
        </Button>
      </form>

      <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        {tasks.length === 0 ? (
          <p className="p-6 text-sm text-[var(--color-text-muted)]">No active tasks assigned.</p>
        ) : (
          tasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">
                  {t.code} — {t.title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">{t.priority}</p>
              </div>
              <div className="flex items-center gap-2">
                {t.isPrivate ? <Badge tone="info">Private (§5.6)</Badge> : null}
                <Badge tone="neutral">{t.status}</Badge>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
