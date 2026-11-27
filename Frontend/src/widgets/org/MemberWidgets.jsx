import { Link } from 'react-router-dom';
import { Badge } from '@/components/common';
import { CompactRowList, RagBadge } from '@/components/dashboard/WidgetPrimitives';
import { ROLE_LABELS } from '@/constants';

export function MyTasksTodayWidget({ data }) {
  return (
    <CompactRowList
      items={data?.tasks}
      emptyText="No tasks currently assigned to you."
      renderItem={(t) => (
        <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div className="min-w-0">
            <Link
              to={`/projects/${t.projectId}/board`}
              className="truncate text-sm font-medium text-[var(--color-text)] hover:underline"
            >
              {t.code} — {t.title}
            </Link>
            <p className="text-xs text-[var(--color-text-muted)]">
              Priority: {t.priority} {t.isPrivate ? '· Private task' : ''}
            </p>
          </div>
          <Badge tone="neutral">{t.status}</Badge>
        </li>
      )}
    />
  );
}

export function MyProjectsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.projects}
      emptyText="You have not joined any projects yet."
      renderItem={(p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <Link
              to={`/projects/${p.id}/overview`}
              className="text-sm font-medium text-[var(--color-text)] hover:underline"
            >
              {p.code} — {p.name}
            </Link>
            <p className="text-xs text-[var(--color-text-muted)]">
              Project role: {ROLE_LABELS[p.role] || p.role}
            </p>
          </div>
          <RagBadge rag={p.rag} />
        </li>
      )}
    />
  );
}

export function MentionsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      emptyText="No unread mentions."
      renderItem={(m) => (
        <li key={m.id} className="py-2.5 first:pt-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--color-text)]">
              {m.author} in {m.context}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">{m.time}</span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{m.excerpt}</p>
        </li>
      )}
    />
  );
}
