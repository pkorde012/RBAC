import { Badge } from '@/components/common';
import { CompactRowList, RagBadge, StatPair } from '@/components/dashboard/WidgetPrimitives';

export function TestRunsInProgressWidget({ data }) {
  return (
    <CompactRowList
      items={data?.runs}
      emptyText="No active test runs."
      renderItem={(run) => (
        <li key={run.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{run.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Owner: {run.owner} · Passed {run.passed}, Failed {run.failed}
            </p>
          </div>
          <Badge tone={run.failed > 0 ? 'danger' : 'success'}>
            {run.pending > 0 ? `${run.pending} pending` : 'Completed'}
          </Badge>
        </li>
      )}
    />
  );
}

export function BugsBySeverityWidget({ data }) {
  const counts = data?.counts || {};
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatPair label="Critical" value={counts.Critical ?? 0} />
      <StatPair label="High" value={counts.High ?? 0} />
      <StatPair label="Medium" value={counts.Medium ?? 0} />
      <StatPair label="Low" value={counts.Low ?? 0} />
    </div>
  );
}

export function StoriesReadyForTestingWidget({ data }) {
  return (
    <CompactRowList
      items={data?.stories}
      emptyText="No stories queued for QA."
      renderItem={(s) => (
        <li key={s.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <span className="text-sm font-medium text-[var(--color-text)]">
            {s.code} — {s.title}
          </span>
          <Badge tone="warning">{s.status}</Badge>
        </li>
      )}
    />
  );
}

export function ProjectOverviewWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatPair label="Portfolio" value={data.portfolio} />
      <StatPair label="Methodology" value={data.methodology} />
      <StatPair label="Members" value={data.memberCount} />
      <StatPair label="Target date" value={data.targetDate} />
    </div>
  );
}

export function MilestonesWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      emptyText="No milestones published."
      renderItem={(m) => (
        <li key={m.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{m.milestone}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Due {m.dueDate}</p>
          </div>
          <Badge tone={m.status === 'Approved' ? 'success' : 'warning'}>{m.status}</Badge>
        </li>
      )}
    />
  );
}

export function LatestStatusReportWidget({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--color-text-muted)]">
          Published {data.publishedAt} by {data.author}
        </span>
        <RagBadge rag={data.rag} />
      </div>
      <p className="text-sm text-[var(--color-text)]">{data.headline}</p>
    </div>
  );
}
