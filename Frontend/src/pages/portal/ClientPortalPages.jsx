import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Button, DataTable, PageSkeleton } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/permissions';
import {
  addStoryComment,
  decideClientDeliverable,
  fetchProjectWork,
  submitClientRequest,
} from '@/services';

function useClientPortalData() {
  const { projectId } = useParams();
  const { user } = useAuth();
  return {
    projectId,
    query: useQuery({
      queryKey: ['portal-work', projectId, user?.id],
      queryFn: () => fetchProjectWork(projectId),
    }),
  };
}

export function ClientHomePage() {
  const { projectId, query } = useClientPortalData();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState({});

  const commentMutation = useMutation({
    mutationFn: ({ storyId, body }) =>
      addStoryComment(projectId, storyId, { body, thread: 'client' }),
    onSuccess: (_, vars) => {
      setCommentText((prev) => ({ ...prev, [vars.storyId]: '' }));
      queryClient.invalidateQueries({ queryKey: ['portal-work', projectId] });
      toast.success('Comment sent to delivery team');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const { project, stories = [], deliverables = [], usersMap = {} } = query.data || {};
  const pendingDeliverables = deliverables.filter((d) => d.status === 'Ready for review');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          {project?.name} — Client Portal
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Simplified milestone view, deliverables awaiting approval, and client-visible items (§5.7).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-base font-semibold">Deliverables awaiting your review</h2>
          {pendingDeliverables.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">No deliverables pending approval.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--color-border)]">
              {pendingDeliverables.map((d) => (
                <li key={d.id} className="py-2.5 first:pt-0">
                  <p className="text-sm font-medium">{d.title}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {d.milestone} · Due {d.dueDate}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="text-base font-semibold">Latest status &amp; forecast</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Target completion: <strong>{project?.targetDate}</strong>
          </p>
          {project?.slipReason ? (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Forecast note: {project.slipReason}
            </p>
          ) : (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Forecast summary is kept internal by the Project Manager.
            </p>
          )}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Client-visible deliverables &amp; stories</h2>
        {stories.map((s) => (
          <div
            key={s.id}
            className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">
                  {s.code} — {s.title}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  Client-facing contacts:{' '}
                  {s.assigneeIds?.length
                    ? s.assigneeIds.map((uid) => usersMap[uid] || 'Team Member').join(', ')
                    : 'Project Manager'}
                </p>
              </div>
              <Badge tone="brand">{s.status}</Badge>
            </div>

            <div className="border-t border-[var(--color-border)] pt-2.5">
              <p className="text-xs font-medium text-[var(--color-text-secondary)]">
                Client comment thread ({s.clientComments?.length || 0})
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {(s.clientComments || []).map((c) => (
                  <li key={c.id} className="rounded-[var(--radius-sm)] bg-[var(--color-surface-subtle)] p-2 text-xs">
                    <strong>{c.authorName}:</strong> {c.body}
                  </li>
                ))}
              </ul>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = (commentText[s.id] || '').trim();
                  if (txt) commentMutation.mutate({ storyId: s.id, body: txt });
                }}
                className="mt-2 flex gap-2"
              >
                <label htmlFor={`client-comment-${s.id}`} className="sr-only">
                  Add client comment
                </label>
                <input
                  id={`client-comment-${s.id}`}
                  type="text"
                  value={commentText[s.id] || ''}
                  onChange={(e) => setCommentText((p) => ({ ...p, [s.id]: e.target.value }))}
                  placeholder="Comment in client thread..."
                  className="h-8 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-2.5 text-xs"
                />
                <Button size="sm" type="submit">
                  Send
                </Button>
              </form>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export function ClientMilestonesPage() {
  const { query } = useClientPortalData();
  if (query.isLoading) return <PageSkeleton />;
  const { deliverables = [] } = query.data || {};
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Milestone timeline</h1>
      <DataTable
        caption="Client-visible milestones"
        rows={deliverables}
        columns={[
          { key: 'milestone', header: 'Milestone' },
          { key: 'dueDate', header: 'Target date' },
          {
            key: 'status',
            header: 'Status',
            render: (d) => <Badge tone={d.status === 'Approved' ? 'success' : 'warning'}>{d.status}</Badge>,
          },
        ]}
      />
    </div>
  );
}

export function ClientDeliverablesPage() {
  const { projectId, query } = useClientPortalData();
  const queryClient = useQueryClient();

  const decisionMutation = useMutation({
    mutationFn: ({ id, decision }) => decideClientDeliverable(projectId, id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-work', projectId] });
      toast.success('Deliverable sign-off recorded');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const deliverables = query.data?.deliverables || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Deliverable approvals</h1>
      <div className="space-y-3">
        {deliverables.map((d) => (
          <div
            key={d.id}
            className="flex flex-wrap items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
          >
            <div>
              <p className="text-sm font-semibold">{d.title}</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                {d.milestone} · Due {d.dueDate}
              </p>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{d.summary}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <Badge tone={d.status === 'Approved' ? 'success' : d.status === 'Changes requested' ? 'danger' : 'warning'}>
                {d.status}
              </Badge>
              {d.status === 'Ready for review' ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => decisionMutation.mutate({ id: d.id, decision: 'approve' })}
                  >
                    Approve deliverable
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => decisionMutation.mutate({ id: d.id, decision: 'reject' })}
                  >
                    Request changes
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ClientFilesPage() {
  const files = [
    { id: 'cf-1', name: 'HSM_Key_Ceremony_Runbook_v3.pdf', uploadedBy: 'Aditi Sharma', size: '1.4 MB' },
    { id: 'cf-2', name: 'SOC2_Access_Matrix_Signoff.pdf', uploadedBy: 'Vikram Nair', size: '890 KB' },
  ];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Shared client files</h1>
      <DataTable
        caption="Client-visible folder"
        rows={files}
        columns={[
          { key: 'name', header: 'Document' },
          { key: 'uploadedBy', header: 'Shared by' },
          { key: 'size', header: 'Size', align: 'right' },
        ]}
      />
    </div>
  );
}

export function ClientStatusPage() {
  const { projectId, query } = useClientPortalData();
  const queryClient = useQueryClient();
  const { can } = usePermissions(projectId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');

  const requestMutation = useMutation({
    mutationFn: () => submitClientRequest(projectId, { title, description, priority }),
    onSuccess: () => {
      setTitle('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['portal-work', projectId] });
      toast.success('Request sent to Project Manager inbox (§5.7)');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const requests = query.data?.clientRequests || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Status reports &amp; Change requests</h1>

      {can('story.create') ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) requestMutation.mutate();
          }}
          className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
        >
          <div>
            <h2 className="text-base font-semibold">Submit a new request (§5.7)</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Requests land in the PM/PO inbox and convert to backlog stories once accepted.
            </p>
          </div>
          <div>
            <label htmlFor="creq-title" className="block text-sm font-medium">
              Request title
            </label>
            <input
              id="creq-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="creq-priority" className="block text-sm font-medium">
                Suggested priority
              </label>
              <select
                id="creq-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="creq-desc" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="creq-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-2.5 text-sm"
            />
          </div>
          <Button type="submit" disabled={requestMutation.isPending}>
            Submit request
          </Button>
        </form>
      ) : null}

      <DataTable
        caption="Submitted client requests"
        rows={requests}
        columns={[
          { key: 'title', header: 'Request' },
          { key: 'priority', header: 'Priority' },
          { key: 'status', header: 'Triage status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}
