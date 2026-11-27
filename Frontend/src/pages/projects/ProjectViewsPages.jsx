import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Banner, Button, DataTable, PageSkeleton } from '@/components/common';
import { StoryDrawer } from '@/components/tasks/StoryDrawer';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, formatBudget, usePermissions } from '@/permissions';
import {
  acceptClientRequest,
  decideAiAction,
  fetchProjectWork,
  updateProjectAiAutonomy,
  updateProjectSettings,
} from '@/services';

function useProjectWorkQuery() {
  const { id: projectId } = useParams();
  const { user } = useAuth();
  return {
    projectId,
    query: useQuery({
      queryKey: ['project-work', projectId, user?.id],
      queryFn: () => fetchProjectWork(projectId),
    }),
  };
}

export function BacklogPage() {
  const { projectId, query } = useProjectWorkQuery();
  const queryClient = useQueryClient();
  const { can } = usePermissions(projectId);
  const [selectedStory, setSelectedStory] = useState(null);

  const acceptMutation = useMutation({
    mutationFn: (reqId) => acceptClientRequest(projectId, reqId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('Client request converted into a backlog story (§5.7)');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const stories = query.data?.stories || [];
  const clientRequests = query.data?.clientRequests || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Backlog &amp; Client Requests</h1>

      {clientRequests.length > 0 ? (
        <section className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)]/35 p-4">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Client portal request inbox (§5.7)
          </h2>
          <div className="space-y-2">
            {clientRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--color-text)]">{req.title}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Submitted by {req.requestedByName} · Suggested priority: {req.priority}
                  </p>
                </div>
                {req.status === 'pending' && can('story.create') ? (
                  <Button size="sm" onClick={() => acceptMutation.mutate(req.id)}>
                    Accept to backlog
                  </Button>
                ) : (
                  <Badge tone="success">{req.status}</Badge>
                )}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <DataTable
        caption="Project backlog"
        rows={stories}
        onRowClick={(r) => setSelectedStory(r)}
        exportFilename={`${projectId}-backlog.csv`}
        columns={[
          { key: 'code', header: 'Key', sortable: true },
          { key: 'title', header: 'Story', sortable: true },
          { key: 'epic', header: 'Epic', sortable: true },
          { key: 'priority', header: 'Priority', sortable: true },
          { key: 'points', header: 'Points', align: 'right', sortable: true },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <Badge tone="neutral">{r.status}</Badge>,
          },
        ]}
      />

      <StoryDrawer
        story={selectedStory}
        projectId={projectId}
        open={Boolean(selectedStory)}
        onClose={() => setSelectedStory(null)}
      />
    </div>
  );
}

export function SprintsPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const stories = query.data?.stories || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Sprints</h1>
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Sprint 14 (Active)</h2>
            <p className="text-xs text-[var(--color-text-muted)]">20 Nov – 04 Dec 2026</p>
          </div>
          <Badge tone="brand">{stories.length} stories committed</Badge>
        </div>
      </div>
      <DataTable
        caption="Active sprint scope"
        rows={stories}
        columns={[
          { key: 'code', header: 'Key' },
          { key: 'title', header: 'Title' },
          { key: 'sprint', header: 'Sprint' },
          { key: 'points', header: 'Points', align: 'right' },
          { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}

export function ReleasesPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const deliverables = query.data?.deliverables || [];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Releases &amp; Milestones</h1>
      <DataTable
        caption="Releases and milestones"
        rows={deliverables}
        columns={[
          { key: 'milestone', header: 'Milestone' },
          { key: 'title', header: 'Release deliverable' },
          { key: 'dueDate', header: 'Target date' },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <Badge tone={r.status === 'Approved' ? 'success' : 'warning'}>{r.status}</Badge>,
          },
        ]}
      />
    </div>
  );
}

export function MyTasksPage() {
  const { projectId, query } = useProjectWorkQuery();
  const { user } = useAuth();
  const [selected, setSelected] = useState(null);
  if (query.isLoading) return <PageSkeleton />;
  const myStories = (query.data?.stories || []).filter(
    (s) => s.assigneeIds?.includes(user.id) || s.createdBy === user.id
  );
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">My project tasks</h1>
      <DataTable
        caption="Assigned project tasks"
        rows={myStories}
        onRowClick={setSelected}
        columns={[
          { key: 'code', header: 'Key' },
          { key: 'title', header: 'Task' },
          { key: 'priority', header: 'Priority' },
          { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
      <StoryDrawer
        story={selected}
        projectId={projectId}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

export function TimelinePage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const deliverables = query.data?.deliverables || [];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Milestone timeline</h1>
      <div className="space-y-3">
        {deliverables.map((d) => (
          <div
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div>
              <p className="text-sm font-semibold">{d.milestone}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {d.title} · Due {d.dueDate}
              </p>
            </div>
            <Badge tone={d.status === 'Approved' ? 'success' : 'warning'}>{d.status}</Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TestsPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const runs = query.data?.testRuns || [];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">QA test plans &amp; runs</h1>
      <DataTable
        caption="Test execution suites"
        rows={runs}
        columns={[
          { key: 'name', header: 'Suite' },
          { key: 'owner', header: 'QA Owner' },
          { key: 'passed', header: 'Passed', align: 'right' },
          { key: 'failed', header: 'Failed', align: 'right' },
          { key: 'pending', header: 'Pending', align: 'right' },
        ]}
      />
    </div>
  );
}

export function BugsPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const bugs = query.data?.bugs || [];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Bugs &amp; Defects</h1>
      <DataTable
        caption="Project defects"
        rows={bugs}
        columns={[
          { key: 'code', header: 'Key' },
          { key: 'title', header: 'Defect summary' },
          {
            key: 'severity',
            header: 'Severity',
            render: (b) => <Badge tone={b.severity === 'Critical' ? 'danger' : 'warning'}>{b.severity}</Badge>,
          },
          { key: 'status', header: 'Status', render: (b) => <Badge>{b.status}</Badge> },
        ]}
      />
    </div>
  );
}

export function FilesPage() {
  const files = [
    { id: 'f-1', name: 'HSM_Key_Ceremony_Runbook_v3.pdf', uploadedBy: 'Aditi Sharma', visibility: 'Client-visible', size: '1.4 MB' },
    { id: 'f-2', name: 'Internal_Rate_Card_Reconciliation.xlsx', uploadedBy: 'Siddharth Iyer', visibility: 'Internal only', size: '420 KB' },
  ];
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Project files</h1>
      <DataTable
        caption="Project documents"
        rows={files}
        columns={[
          { key: 'name', header: 'Filename' },
          { key: 'uploadedBy', header: 'Uploaded by' },
          { key: 'visibility', header: 'Visibility', render: (f) => <Badge tone={f.visibility === 'Client-visible' ? 'brand' : 'neutral'}>{f.visibility}</Badge> },
          { key: 'size', header: 'Size', align: 'right' },
        ]}
      />
    </div>
  );
}

export function TimePage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const timesheets = query.data?.timesheets || [];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Project time logs</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Scoped to your project role (§5.5). Expired guests retain logged hours marked "(expired guest)".
        </p>
      </div>
      <DataTable
        caption="Project time logs"
        rows={timesheets}
        exportFilename="project-time-visible.csv"
        columns={[
          { key: 'userName', header: 'Person' },
          { key: 'storyCode', header: 'Story' },
          { key: 'date', header: 'Date' },
          { key: 'hours', header: 'Hours', align: 'right' },
          { key: 'status', header: 'Approval', render: (t) => <Badge tone={t.status === 'approved' ? 'success' : 'warning'}>{t.status}</Badge> },
        ]}
      />
    </div>
  );
}

export function BudgetPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const p = query.data?.project;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Project budget</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Approved budget</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{formatBudget(p?.budgetTotal)}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Actual spend</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{formatBudget(p?.budgetSpent)}</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Forecast at completion</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{formatBudget(p?.budgetForecast)}</p>
        </div>
      </div>
    </div>
  );
}

export function ClientPortalConfigPage() {
  const { projectId, query } = useProjectWorkQuery();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (patch) => updateProjectSettings(projectId, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('Client portal configuration saved');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const p = query.data?.project;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Client Portal settings</h1>
      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Expose milestone delay forecast in Client Portal (§5.5)</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Clients never see internal comments, budgets, or non-client-facing member names.
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(p?.clientForecastVisible)}
            onChange={(e) => mutation.mutate({ clientForecastVisible: e.target.checked })}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
        </label>
      </div>
    </div>
  );
}

export function ProjectReportsPage() {
  const { query } = useProjectWorkQuery();
  if (query.isLoading) return <PageSkeleton />;
  const teamHealth = query.data?.teamHealth;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">
        Project reports &amp; team health
      </h1>
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-base font-semibold">Team health aggregate (§5.6 min 5 people rule)</h2>
        {teamHealth?.suppressed ? (
          <p className="mt-2 text-sm text-[var(--color-warning)]">{teamHealth.message}</p>
        ) : teamHealth ? (
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Group health score: <strong>{teamHealth.score}/100</strong>
          </p>
        ) : (
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            Team health aggregates unavailable for your project role.
          </p>
        )}
      </div>
    </div>
  );
}

export function ProjectAiAgentsPage() {
  const { projectId, query } = useProjectWorkQuery();
  const queryClient = useQueryClient();
  const { can } = usePermissions(projectId);

  const decideMutation = useMutation({
    mutationFn: ({ id, decision }) => decideAiAction(projectId, id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('AI agent action updated');
    },
  });

  const autonomyMutation = useMutation({
    mutationFn: (aiAutonomy) => updateProjectAiAutonomy(projectId, { aiAutonomy }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-work', projectId] });
      toast.success('Project agent autonomy updated');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const p = query.data?.project;
  const actions = query.data?.aiActions || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Project AI Agents</h1>

      <Can permission="ai.autonomy.set" projectId={projectId}>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <label htmlFor="proj-ai-autonomy" className="block text-sm font-medium">
            Autonomy ceiling for project agents (capped by org policy §5.5)
          </label>
          <select
            id="proj-ai-autonomy"
            value={p?.aiAutonomy || 'off'}
            onChange={(e) => autonomyMutation.mutate(e.target.value)}
            className="mt-2 h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          >
            <option value="off">Disabled</option>
            <option value="read_only">Copilot Q&amp;A only</option>
            <option value="suggest_with_approval">Propose actions requiring human approval</option>
          </select>
        </div>
      </Can>

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Agent actions &amp; schedule queue (R11)</h2>
        {actions.map((a) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">{a.title}</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Scoped permissions: {a.actorName}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={a.pausedDueToPmLoss ? 'danger' : a.status === 'pending' ? 'warning' : 'success'}>
                {a.pausedDueToPmLoss ? EDGE_CASE_MESSAGES.R11_AI_PAUSED_PM_LOST_ACCESS : a.status}
              </Badge>
              {a.status === 'pending' && can('ai.action.approve') && !a.pausedDueToPmLoss ? (
                <>
                  <Button size="sm" onClick={() => decideMutation.mutate({ id: a.id, decision: 'approve' })}>
                    Approve
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => decideMutation.mutate({ id: a.id, decision: 'reject' })}>
                    Reject
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { id: projectId } = useParams();
  const { query } = useProjectWorkQuery();
  const queryClient = useQueryClient();
  const [nameDraft, setNameDraft] = useState('');

  const mutation = useMutation({
    mutationFn: (patch) => updateProjectSettings(projectId, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      toast.success('Project settings updated');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const p = query.data?.project;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Project settings</h1>
        <div className="flex gap-2">
          <Link to={`/projects/${projectId}/settings/members`}>
            <Button variant="secondary" size="sm">Manage members (P2-04)</Button>
          </Link>
          <Link to={`/projects/${projectId}/access-requests`}>
            <Button variant="secondary" size="sm">Access requests (P2-07)</Button>
          </Link>
        </div>
      </div>

      <Banner variant="info" title={`Current project key: ${p?.code}`}>
        Methodology: {p?.methodology} · Target date: {p?.targetDate}
      </Banner>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (nameDraft.trim()) mutation.mutate({ name: nameDraft.trim() });
        }}
        className="max-w-lg space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
      >
        <label htmlFor="proj-rename" className="block text-sm font-medium">
          Project name
        </label>
        <input
          id="proj-rename"
          type="text"
          defaultValue={p?.name}
          onChange={(e) => setNameDraft(e.target.value)}
          className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
        />
        <Button type="submit" disabled={mutation.isPending}>
          Save settings
        </Button>
      </form>
    </div>
  );
}
