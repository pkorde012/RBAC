import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Lock, MessageSquare, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, SlideOverDrawer } from '@/components/common';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, formatHours, usePermissions } from '@/permissions';
import { addStoryComment, deleteProjectStory, updateProjectStory } from '@/services';
import { formatRelativeTime } from '@/utils';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'ready_for_review', label: 'Ready for review' },
  { value: 'qa', label: 'QA testing' },
  { value: 'qa_failed', label: 'QA failed' },
  { value: 'done', label: 'Done' },
];

/**
 * Plane-inspired slide-over story/task drawer enforcing:
 * - §5.6 hoursBreakdown fallback to hoursTotal only
 * - §5.7 Client-visible toggle & dual Internal vs Client comment threads
 * - R03 Owner inactive badge
 */
export function StoryDrawer({ story, projectId, open, onClose }) {
  const { isPreviewMode } = useAuth();
  const { can } = usePermissions(projectId);
  const queryClient = useQueryClient();

  const [commentTab, setCommentTab] = useState('internal');
  const [commentDraft, setCommentDraft] = useState('');

  const updateMutation = useMutation({
    mutationFn: (patch) => updateProjectStory(projectId, story.id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('Story updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteProjectStory(projectId, story.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      onClose();
      toast.success('Moved to 30-day trash');
    },
    onError: (err) => toast.error(err.message),
  });

  const commentMutation = useMutation({
    mutationFn: (payload) => addStoryComment(projectId, story.id, payload),
    onSuccess: () => {
      setCommentDraft('');
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('Comment posted');
    },
    onError: (err) => toast.error(err.message),
  });

  if (!story) return null;

  const canChangeStatus =
    !isPreviewMode &&
    (can('story.status.change', story) || can('story.status.qaFail'));
  const canToggleClientVisible =
    !isPreviewMode &&
    (can('client.portal.configure') || can('story.clientVisible.toggle'));
  const canSeeInternalComments = can('comment.internal.view');
  const activeTab = canSeeInternalComments ? commentTab : 'client';
  const comments =
    activeTab === 'internal' ? story.internalComments || [] : story.clientComments || [];
  const hoursView = formatHours(story.hoursBreakdown, story.hoursTotal);

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={`${story.code} — ${story.title}`}
      subtitle={`Epic: ${story.epic || 'General'} · Priority: ${story.priority}`}
      footer={
        <Can permission="story.delete" resource={story} projectId={projectId}>
          {!isPreviewMode ? (
            <Button
              variant="danger"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete story
            </Button>
          ) : null}
        </Can>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {story.ownerInactive ? (
            <Badge tone="danger">{EDGE_CASE_MESSAGES.R03_OWNER_INACTIVE}</Badge>
          ) : null}
          {story.isPrivate ? (
            <Badge tone="info">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Private task
            </Badge>
          ) : null}
          {story.clientVisible ? <Badge tone="brand">Client-visible</Badge> : null}
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="story-status-select" className="block text-xs font-medium text-[var(--color-text-secondary)]">
              Workflow status
            </label>
            {canChangeStatus ? (
              <select
                id="story-status-select"
                value={story.status}
                onChange={(e) => updateMutation.mutate({ status: e.target.value })}
                className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 text-sm"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={
                      can('story.status.qaFail') &&
                      !can('story.status.change', story) &&
                      opt.value !== 'qa_failed'
                    }
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-1 text-sm font-medium">{story.status}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--color-text-secondary)]">
                Client portal visibility (§5.7)
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Default off; PM/Lead/PO controlled
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle client visibility"
              disabled={!canToggleClientVisible}
              checked={Boolean(story.clientVisible)}
              onChange={(e) => updateMutation.mutate({ clientVisible: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-brand)]"
            />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Description</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {story.description || 'No description provided.'}
          </p>
        </div>

        {story.acceptanceCriteria ? (
          <div>
            <h3 className="text-sm font-semibold text-[var(--color-text)]">Acceptance criteria</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-[var(--color-text-secondary)]">
              {story.acceptanceCriteria}
            </p>
          </div>
        ) : null}

        {hoursView.totalLabel ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--color-text)]">Time logged (§5.6)</h3>
              <span className="text-sm font-semibold text-[var(--color-text)] tabular-nums">
                Total: {hoursView.totalLabel}
              </span>
            </div>
            {hoursView.breakdown ? (
              <ul className="mt-2 divide-y divide-[var(--color-border)] text-xs">
                {hoursView.breakdown.map((b) => (
                  <li key={b.userId} className="flex justify-between py-1.5">
                    <span>{b.name}</span>
                    <span className="tabular-nums">{b.hoursLabel}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Individual hours breakdown hidden for your role; showing aggregate total only.
              </p>
            )}
          </div>
        ) : null}

        <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
          <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
            {canSeeInternalComments ? (
              <button
                type="button"
                onClick={() => setCommentTab('internal')}
                className={`rounded-[var(--radius-sm)] px-3 py-1 text-xs font-medium ${
                  activeTab === 'internal'
                    ? 'bg-[var(--color-brand-subtle)] text-[var(--color-brand-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
                }`}
              >
                Internal comments ({story.internalComments?.length || 0})
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setCommentTab('client')}
              className={`rounded-[var(--radius-sm)] px-3 py-1 text-xs font-medium ${
                activeTab === 'client'
                  ? 'bg-[var(--color-brand-subtle)] text-[var(--color-brand-text)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)]'
              }`}
            >
              Client thread ({story.clientComments?.length || 0})
            </button>
          </div>

          <ul className="space-y-2.5">
            {comments.length === 0 ? (
              <li className="text-xs text-[var(--color-text-muted)]">
                No comments in this thread yet.
              </li>
            ) : (
              comments.map((c) => (
                <li
                  key={c.id}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--color-text)]">{c.authorName}</span>
                    <span className="text-[var(--color-text-muted)]">
                      {formatRelativeTime(c.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{c.body}</p>
                </li>
              ))
            )}
          </ul>

          <Can permission="comment.create" resource={story} projectId={projectId}>
            {!isPreviewMode ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (commentDraft.trim()) {
                    commentMutation.mutate({ body: commentDraft.trim(), thread: activeTab });
                  }
                }}
                className="flex gap-2"
              >
                <label htmlFor="story-comment-input" className="sr-only">
                  Add comment
                </label>
                <input
                  id="story-comment-input"
                  type="text"
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder={`Post to ${activeTab} thread...`}
                  className="h-9 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
                />
                <Button type="submit" size="sm" disabled={!commentDraft.trim()}>
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  Post
                </Button>
              </form>
            ) : null}
          </Can>
        </div>
      </div>
    </SlideOverDrawer>
  );
}
