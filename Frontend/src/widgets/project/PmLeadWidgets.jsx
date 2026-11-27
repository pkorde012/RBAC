import { useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';
import { Badge, Button } from '@/components/common';
import { CompactRowList, RagBadge, StatPair } from '@/components/dashboard/WidgetPrimitives';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { Can, formatBudget } from '@/permissions';
import { decideAiAction } from '@/services';

export function ProjectHealthWidget({ data }) {
  if (!data) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <RagBadge rag={data.rag} />
          <Badge tone="neutral">{data.methodology}</Badge>
        </div>
        <p className="text-xs text-[var(--color-text-secondary)]">Target delivery: {data.targetDate}</p>
      </div>
      {data.hasZeroPm ? <Badge tone="danger">Zero PMs assigned (R05)</Badge> : null}
    </div>
  );
}

export function DelayPredictionWidget({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-2">
      <Badge tone={data.slipDays > 0 ? 'danger' : 'success'}>
        {data.slipDays > 0 ? `Projected slip: +${data.slipDays} days` : 'On baseline schedule'}
      </Badge>
      <p className="text-sm text-[var(--color-text-secondary)]">{data.reason}</p>
    </div>
  );
}

export function SprintBurndownWidget({ data }) {
  const series = data?.series || [];
  return (
    <div className="space-y-2">
      <p className="text-xs text-[var(--color-text-secondary)]">
        Remaining sprint points vs ideal linear burn curve.
      </p>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="ideal" name="Ideal" stroke="#94a3b8" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="actual" name="Actual remaining" stroke="#4338ca" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function BlockersWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      emptyText="No active blockers reported."
      renderItem={(b) => (
        <li key={b.id} className="flex items-start justify-between gap-2 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">
              {b.code} — {b.title}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">{b.note}</p>
          </div>
          <Badge tone="danger">Blocker</Badge>
        </li>
      )}
    />
  );
}

export function AiActionsWaitingWidget({ data }) {
  const { id: projectId } = useParams();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ actionId, decision }) => decideAiAction(projectId, actionId, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-widgets-data'] });
      toast.success('AI action decision recorded');
    },
  });

  return (
    <CompactRowList
      items={data?.actions}
      emptyText="No AI actions awaiting approval."
      renderItem={(a) => (
        <li key={a.id} className="space-y-2 py-2.5 first:pt-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">{a.title}</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Acting under: {a.actorName} (R11)
              </p>
            </div>
            <Badge tone={a.pausedDueToPmLoss ? 'danger' : a.status === 'pending' ? 'warning' : 'success'}>
              {a.pausedDueToPmLoss ? EDGE_CASE_MESSAGES.R11_AI_PAUSED_PM_LOST_ACCESS : a.status}
            </Badge>
          </div>
          {a.status === 'pending' && !a.pausedDueToPmLoss ? (
            <Can permission="ai.action.approve">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => mutation.mutate({ actionId: a.id, decision: 'approve' })}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => mutation.mutate({ actionId: a.id, decision: 'reject' })}
                >
                  Reject
                </Button>
              </div>
            </Can>
          ) : null}
        </li>
      )}
    />
  );
}

export function BudgetVsActualWidget({ data }) {
  if (!data) {
    return (
      <p className="text-sm text-[var(--color-text-muted)]">
        Budget figures are restricted for your role (§5.6).
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <StatPair label="Approved budget" value={formatBudget(data.budgetTotal)} />
      <StatPair label="Spent to date" value={formatBudget(data.budgetSpent)} />
      <StatPair label="Forecast at completion" value={formatBudget(data.budgetForecast)} />
    </div>
  );
}

export function SprintBoardWidget({ data }) {
  const counts = data?.counts || {};
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatPair label="To do" value={counts.todo ?? 0} />
      <StatPair label="In progress" value={counts.in_progress ?? 0} />
      <StatPair label="QA / Review" value={counts.qa ?? 0} />
      <StatPair label="Done" value={counts.done ?? 0} />
    </div>
  );
}

export function TeamWorkloadWidget({ data }) {
  return (
    <CompactRowList
      items={data?.members}
      renderItem={(m) => (
        <li key={m.name} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <span className="text-sm font-medium text-[var(--color-text)]">{m.name}</span>
          <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
            {m.points} pts · {m.capacityPct}% allocated
          </span>
        </li>
      )}
    />
  );
}

export function StandupSummaryWidget({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Badge tone="success">Completed: {data.completed}</Badge>
        <Badge tone="info">Planned: {data.planned}</Badge>
        <Badge tone="danger">Blockers: {data.flaggedBlockers}</Badge>
      </div>
      <p className="text-sm text-[var(--color-text-secondary)]">{data.highlight}</p>
    </div>
  );
}

export function TimesheetsToApproveWidget({ data }) {
  return (
    <CompactRowList
      items={data?.entries}
      emptyText="All team timesheets approved."
      renderItem={(t) => (
        <li key={t.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{t.userName}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t.storyCode} · {t.date}
            </p>
          </div>
          <Badge tone="warning">{t.hours}h pending</Badge>
        </li>
      )}
    />
  );
}
