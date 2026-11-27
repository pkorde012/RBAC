import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Button, DataTable, PageSkeleton } from '@/components/common';
import { RagBadge } from '@/components/dashboard/WidgetPrimitives';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import {
  Can,
  formatBudget,
  formatLeaveReason,
  formatRate,
  usePermissions,
} from '@/permissions';
import {
  fetchAuditLogs,
  fetchOrgModuleData,
  fetchOrgSettings,
  fetchProjects,
  simulateEdgeCaseEvent,
  updateOrgSettings,
} from '@/services';
import { formatRelativeTime } from '@/utils';

export function PortfolioPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['portfolio-projects', user?.id],
    queryFn: () => fetchProjects(),
  });
  if (query.isLoading) return <PageSkeleton />;
  const projects = query.data?.projects || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Portfolio</h1>
      <DataTable
        caption="Portfolio RAG overview"
        rows={projects}
        exportFilename="planiq-portfolio.csv"
        columns={[
          { key: 'code', header: 'Code' },
          {
            key: 'name',
            header: 'Project',
            render: (p) => (
              <Link to={`/projects/${p.id}/overview`} className="font-medium text-[var(--color-brand-text)] hover:underline">
                {p.name}
              </Link>
            ),
          },
          { key: 'portfolio', header: 'Portfolio' },
          { key: 'rag', header: 'Health', render: (p) => <RagBadge rag={p.rag} /> },
          { key: 'targetDate', header: 'Target date' },
        ]}
      />
    </div>
  );
}

export function ResourcesPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['module-resources', user?.id],
    queryFn: () => fetchOrgModuleData('resources'),
  });
  if (query.isLoading) return <PageSkeleton />;
  const people = query.data?.people || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Resources &amp; Capacity</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Utilisation and availability across teams. Leave reasons appear only to Resource Managers and self (§5.6).
        </p>
      </div>
      <DataTable
        caption="Organisation resource allocation"
        rows={people}
        exportFilename="planiq-resources.csv"
        columns={[
          { key: 'name', header: 'Person' },
          { key: 'skills', header: 'Skills', exportValue: (r) => r.skills.join('; '), render: (r) => r.skills.join(', ') || '—' },
          {
            key: 'allocationPct',
            header: 'Allocated %',
            align: 'right',
            render: (r) => (
              <Badge tone={r.allocationPct > 100 ? 'danger' : r.allocationPct < 50 ? 'info' : 'success'}>
                {r.allocationPct ?? 0}%
              </Badge>
            ),
          },
          {
            key: 'leaveReason',
            header: 'Leave note',
            render: (r) => (r.leaveReason ? formatLeaveReason(r.leaveReason) : 'Active'),
          },
        ]}
      />
    </div>
  );
}

export function FinancePage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['module-finance', user?.id],
    queryFn: () => fetchOrgModuleData('finance'),
  });
  if (query.isLoading) return <PageSkeleton />;
  const people = query.data?.people || [];
  const projects = query.data?.projects || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Finance, Rates &amp; Budgets</h1>
      <DataTable
        caption="Person cost and billing rates"
        rows={people}
        exportFilename="planiq-rates.csv"
        columns={[
          { key: 'name', header: 'Person' },
          { key: 'grade', header: 'Grade' },
          { key: 'costCentre', header: 'Cost centre' },
          { key: 'costRate', header: 'Cost rate / hr', align: 'right', render: (r) => formatRate(r.costRate) },
          { key: 'billingRate', header: 'Billing rate / hr', align: 'right', render: (r) => formatRate(r.billingRate) },
        ]}
      />
      <DataTable
        caption="Project budgets"
        rows={projects}
        columns={[
          { key: 'name', header: 'Project' },
          { key: 'budgetTotal', header: 'Total budget', align: 'right', render: (p) => formatBudget(p.budgetTotal) },
          { key: 'budgetSpent', header: 'Actual spend', align: 'right', render: (p) => formatBudget(p.budgetSpent) },
          { key: 'budgetForecast', header: 'Forecast', align: 'right', render: (p) => formatBudget(p.budgetForecast) },
        ]}
      />
    </div>
  );
}

export function ReportsPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['reports-projects', user?.id],
    queryFn: () => fetchProjects(),
  });
  if (query.isLoading) return <PageSkeleton />;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Portfolio &amp; Delivery Reports</h1>
      <p className="text-sm text-[var(--color-text-secondary)]">
        Exports strictly reflect only fields visible to your role (R12).
      </p>
      <DataTable
        caption="Report summary"
        rows={query.data?.projects || []}
        exportFilename="planiq-report-visible.csv"
        columns={[
          { key: 'code', header: 'Key' },
          { key: 'name', header: 'Project' },
          { key: 'rag', header: 'Health' },
          { key: 'targetDate', header: 'Target' },
        ]}
      />
    </div>
  );
}

export function TimesheetPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['module-timesheet', user?.id],
    queryFn: () => fetchOrgModuleData('timesheet'),
  });
  if (query.isLoading) return <PageSkeleton />;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">My Timesheets</h1>
      <DataTable
        caption="Timesheet entries"
        rows={query.data?.timesheets || []}
        columns={[
          { key: 'storyCode', header: 'Story' },
          { key: 'date', header: 'Date' },
          { key: 'hours', header: 'Hours', align: 'right' },
          { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
        ]}
      />
    </div>
  );
}

export function OrgAiAgentsPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['module-ai', user?.id],
    queryFn: () => fetchOrgModuleData('ai-agents'),
  });
  const settingsMutation = useMutation({
    mutationFn: updateOrgSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['module-ai'] });
      toast.success('Organisation AI policy updated');
    },
  });

  if (query.isLoading) return <PageSkeleton />;
  const orgAi = query.data?.orgAi;
  const actions = query.data?.actions || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Organisation AI Agents</h1>
      <Can permission="ai.org.policy">
        <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <label className="flex cursor-pointer items-center justify-between">
            <span className="text-sm font-medium">Enable AI agents org-wide</span>
            <input
              type="checkbox"
              checked={Boolean(orgAi?.aiOrgEnabled)}
              onChange={(e) => settingsMutation.mutate({ aiOrgEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-brand)]"
            />
          </label>
          <div>
            <label htmlFor="org-ai-cap" className="block text-sm font-medium">
              Maximum project autonomy cap
            </label>
            <select
              id="org-ai-cap"
              value={orgAi?.aiMaxAutonomy || 'suggest_with_approval'}
              onChange={(e) => settingsMutation.mutate({ aiMaxAutonomy: e.target.value })}
              className="mt-1.5 h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              <option value="off">Off across org</option>
              <option value="read_only">Copilot Q&amp;A only</option>
              <option value="suggest_with_approval">Propose with approval</option>
            </select>
          </div>
        </div>
      </Can>

      {!can('ai.org.policy') ? (
        <p className="text-sm text-[var(--color-text-secondary)]">
          Viewing portfolio AI agent activity stream across projects.
        </p>
      ) : null}

      <DataTable
        caption="AI agent queue"
        rows={actions}
        columns={[
          { key: 'title', header: 'Proposed action' },
          { key: 'actorName', header: 'Acting under (R11)' },
          {
            key: 'status',
            header: 'Status',
            render: (a) => (
              <Badge tone={a.pausedDueToPmLoss ? 'danger' : 'neutral'}>
                {a.pausedDueToPmLoss ? EDGE_CASE_MESSAGES.R11_AI_PAUSED_PM_LOST_ACCESS : a.status}
              </Badge>
            ),
          },
        ]}
      />
    </div>
  );
}

export function BillingPage() {
  const { hydrateSession } = useAuth();
  const queryClient = useQueryClient();
  const settingsQuery = useQuery({
    queryKey: ['org-settings'],
    queryFn: fetchOrgSettings,
  });

  const planMutation = useMutation({
    mutationFn: (planTier) => simulateEdgeCaseEvent('set_plan', { planTier }),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      await hydrateSession();
      toast.success('Subscription plan tier updated');
    },
  });

  if (settingsQuery.isLoading) return <PageSkeleton />;
  const org = settingsQuery.data?.org;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Billing &amp; Plan Limits</h1>
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold">Current tier: {org?.planTier}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Paid seats limit: {org?.seatLimit} · External limit: {org?.externalLimit}
            </p>
          </div>
          <div className="flex gap-2">
            {['starter', 'professional', 'enterprise'].map((tier) => (
              <Button
                key={tier}
                size="sm"
                variant={org?.planTier === tier ? 'primary' : 'secondary'}
                onClick={() => planMutation.mutate(tier)}
              >
                {tier}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminConsolePage() {
  const queryClient = useQueryClient();
  const settingsQuery = useQuery({ queryKey: ['org-settings'], queryFn: fetchOrgSettings });
  const logsQuery = useQuery({ queryKey: ['admin-audit-logs'], queryFn: () => fetchAuditLogs() });

  const mutation = useMutation({
    mutationFn: updateOrgSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-settings'] });
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      toast.success('Organisation security policy updated');
    },
  });

  if (settingsQuery.isLoading) return <PageSkeleton />;
  const org = settingsQuery.data?.org;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Admin console</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/people"><Button variant="secondary" size="sm">People (P2-01)</Button></Link>
          <Link to="/admin/roles"><Button variant="secondary" size="sm">Roles (P2-03)</Button></Link>
          <Link to="/admin/access-requests"><Button variant="secondary" size="sm">Access requests (P2-07)</Button></Link>
        </div>
      </div>

      <div className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-base font-semibold">Security &amp; Org Policies (R10)</h2>
        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Only company domains for internal users (Enterprise R10)</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Blocks personal email domains such as gmail.com inside the invite modal.
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(org?.requireCompanyDomain)}
            onChange={(e) => mutation.mutate({ requireCompanyDomain: e.target.checked })}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
        </label>

        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Members can create projects (§5.4)</p>
            <p className="text-xs text-[var(--color-text-muted)]">Default enabled org-wide.</p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(org?.membersCanCreateProjects)}
            onChange={(e) => mutation.mutate({ membersCanCreateProjects: e.target.checked })}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
        </label>

        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Allow Guest Collaborators to log time (§5.5)</p>
            <p className="text-xs text-[var(--color-text-muted)]">Applies to Guest tasks.</p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(org?.allowGuestTimeLog)}
            onChange={(e) => mutation.mutate({ allowGuestTimeLog: e.target.checked })}
            className="h-4 w-4 accent-[var(--color-brand)]"
          />
        </label>
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold">Recent audit trail</h2>
        <DataTable
          caption="Organisation audit log"
          rows={logsQuery.data?.logs || []}
          columns={[
            { key: 'action', header: 'Event' },
            { key: 'actorName', header: 'Actor' },
            { key: 'target', header: 'Target' },
            { key: 'details', header: 'Details' },
            { key: 'timestamp', header: 'When', render: (l) => formatRelativeTime(l.timestamp) },
          ]}
        />
      </div>
    </div>
  );
}
