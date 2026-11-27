import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Modal, PageSkeleton, SearchInput } from '@/components/common';
import { StoryDrawer } from '@/components/tasks/StoryDrawer';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, usePermissions } from '@/permissions';
import { createProjectStory, fetchProjectWork } from '@/services';

const BOARD_COLUMNS = [
  { key: 'todo', label: 'To do', dot: 'bg-slate-400' },
  { key: 'in_progress', label: 'In progress', dot: 'bg-blue-600' },
  { key: 'ready_for_review', label: 'Ready for review', dot: 'bg-amber-500' },
  { key: 'qa', label: 'QA testing', dot: 'bg-violet-600' },
  { key: 'done', label: 'Done', dot: 'bg-green-600' },
];

export function BoardPage() {
  const { id: projectId } = useParams();
  const { user, isPreviewMode } = useAuth();
  const { can } = usePermissions(projectId);
  const queryClient = useQueryClient();

  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [boardSearch, setBoardSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  const workQuery = useQuery({
    queryKey: ['project-work', projectId, user?.id],
    queryFn: () => fetchProjectWork(projectId),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => createProjectStory(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      setCreateOpen(false);
      setTitle('');
      toast.success('Story created');
    },
    onError: (err) => toast.error(err.message),
  });

  if (workQuery.isLoading) return <PageSkeleton />;

  const allStories = workQuery.data?.stories || [];
  const stories = allStories.filter((s) => {
    if (priorityFilter && s.priority !== priorityFilter) return false;
    if (
      boardSearch.trim() &&
      !`${s.code} ${s.title} ${s.epic || ''}`.toLowerCase().includes(boardSearch.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeStory = allStories.find((s) => s.id === selectedStoryId) || null;
  const isReadOnlyBoard = !can('story.create') && !can('story.edit');
  const totalPoints = stories.reduce((sum, s) => sum + (Number(s.points) || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">Board</h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {isReadOnlyBoard
              ? 'Read-only board view for your role (§5.3).'
              : 'Click any card to edit workflow status, toggle Client-visible, or open comment threads.'}
          </p>
        </div>

        <Can permission="story.create" projectId={projectId}>
          {!isPreviewMode ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New story
            </Button>
          ) : null}
        </Can>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={boardSearch}
            onChange={setBoardSearch}
            placeholder="Filter board cards..."
            className="w-64"
          />
          <div>
            <label htmlFor="board-priority-filter" className="sr-only">
              Filter by priority
            </label>
            <select
              id="board-priority-filter"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
            >
              <option value="">All priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
        <span className="text-xs font-medium text-[var(--color-text-muted)] tabular-nums">
          {stories.length} stories · {totalPoints} pts
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 lg:grid-cols-5">
        {BOARD_COLUMNS.map((col) => {
          const colStories = stories.filter(
            (s) => s.status === col.key || (col.key === 'qa' && s.status === 'qa_failed')
          );
          return (
            <section
              key={col.key}
              aria-label={col.label}
              className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]/60 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-0.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} aria-hidden="true" />
                  <h2 className="text-xs font-semibold text-[var(--color-text)]">{col.label}</h2>
                </div>
                <Badge tone="neutral">{colStories.length}</Badge>
              </div>

              <div className="space-y-2.5">
                {colStories.map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setSelectedStoryId(story.id)}
                    className="flex w-full flex-col items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-left shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-brand)]"
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-mono text-xs font-medium text-[var(--color-text-muted)]">
                        {story.code}
                      </span>
                      {story.points !== undefined ? (
                        <span className="rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)] tabular-nums">
                          {story.points} pt
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm font-medium leading-snug text-[var(--color-text)]">
                      {story.title}
                    </p>
                    {story.epic ? (
                      <span className="text-xs text-[var(--color-text-muted)]">{story.epic}</span>
                    ) : null}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <Badge tone={story.priority === 'Critical' ? 'danger' : 'neutral'}>
                        {story.priority}
                      </Badge>
                      {story.clientVisible ? <Badge tone="brand">Client-visible</Badge> : null}
                      {story.ownerInactive ? (
                        <Badge tone="danger">{EDGE_CASE_MESSAGES.R03_OWNER_INACTIVE}</Badge>
                      ) : null}
                      {story.isPrivate ? <Badge tone="info">Private</Badge> : null}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <StoryDrawer
        story={activeStory}
        projectId={projectId}
        open={Boolean(activeStory)}
        onClose={() => setSelectedStoryId(null)}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create story"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!title.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate({ title: title.trim(), priority })}
            >
              Create story
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="new-story-title" className="block text-sm font-medium">
              Title
            </label>
            <input
              id="new-story-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-story-priority" className="block text-sm font-medium">
              Priority
            </label>
            <select
              id="new-story-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
