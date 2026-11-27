import { Badge } from '@/components/common';
import { CompactRowList, StatPair } from '@/components/dashboard/WidgetPrimitives';

export function BacklogHealthWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-3 gap-3">
      <StatPair label="Total stories" value={data.totalStories} />
      <StatPair label="Missing criteria" value={data.missingCriteria} />
      <StatPair label="Client requests" value={data.clientRequestsPending} />
    </div>
  );
}

export function ReleaseScopeWidget({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-[var(--color-text)]">{data.releaseName}</p>
        <Badge tone="brand">Target {data.targetDate}</Badge>
      </div>
      <p className="text-sm text-[var(--color-text-secondary)] tabular-nums">
        {data.readyStories} of {data.committedStories} committed stories ready or completed.
      </p>
    </div>
  );
}

export function StakeholderFeedbackWidget({ data }) {
  const requests = data?.requests || [];
  return (
    <CompactRowList
      items={requests}
      emptyText="No new client portal requests."
      renderItem={(req) => (
        <li key={req.id} className="flex items-start justify-between gap-2 py-2 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{req.title}</p>
            <p className="text-xs text-[var(--color-text-muted)]">From {req.requestedByName}</p>
          </div>
          <Badge tone={req.status === 'pending' ? 'warning' : 'success'}>{req.status}</Badge>
        </li>
      )}
    />
  );
}

export function MyFocusTodayWidget({ data }) {
  return (
    <CompactRowList
      items={data?.tasks}
      emptyText="No stories assigned for focus today."
      renderItem={(t) => (
        <li key={t.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <span className="text-sm font-medium text-[var(--color-text)]">
            {t.code} — {t.title}
          </span>
          <Badge tone="neutral">{t.priority}</Badge>
        </li>
      )}
    />
  );
}

export function MySprintTasksWidget({ data }) {
  return (
    <CompactRowList
      items={data?.tasks}
      emptyText="No sprint tasks assigned to you."
      renderItem={(t) => (
        <li key={t.id} className="flex items-center justify-between gap-2 py-2 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">
              {t.code} — {t.title}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {t.sprint} {t.isPrivate ? '· Private task' : ''}
            </p>
          </div>
          <Badge tone="brand">{t.status}</Badge>
        </li>
      )}
    />
  );
}

export function PrsAwaitingReviewWidget({ data }) {
  return (
    <CompactRowList
      items={data?.prs}
      emptyText="No pull requests awaiting your review."
      renderItem={(pr) => (
        <li key={pr.id} className="py-2 first:pt-0">
          <p className="text-sm font-medium text-[var(--color-text)]">{pr.title}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {pr.repo} · {pr.author}
          </p>
        </li>
      )}
    />
  );
}

export function TimeLoggedThisWeekWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatPair label="Logged this week" value={`${data.loggedHours}h`} />
      <StatPair label="Weekly capacity" value={`${data.targetHours}h`} />
    </div>
  );
}
