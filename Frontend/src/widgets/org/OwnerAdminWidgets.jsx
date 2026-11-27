import { Link } from 'react-router-dom';
import { Badge } from '@/components/common';
import { CompactRowList, RagBadge, StatPair } from '@/components/dashboard/WidgetPrimitives';
import { formatExpiry, formatRelativeTime } from '@/utils';

export function OrgHealthSummaryWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatPair label="Active projects" value={data.activeProjects} />
      <StatPair label="On track" value={data.onTrackCount} />
      <StatPair label="At risk / Red" value={data.atRiskCount} />
      <StatPair label="Policy compliance" value={data.policyScore} hint={`Uptime ${data.uptimePct}`} />
    </div>
  );
}

export function SeatsVsPlanWidget({ data }) {
  if (!data) return null;
  const pct = Math.round((data.internalUsed / data.seatLimit) * 100);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <StatPair
          label="Internal licensed seats"
          value={`${data.internalUsed} / ${data.seatLimit}`}
          hint={`${pct}% utilised`}
        />
        <StatPair
          label="External seats (Client/Guest/Auditor)"
          value={`${data.externalUsed} / ${data.externalLimit}`}
          hint="Does not consume paid seats (§5.2)"
        />
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
        <div
          className="h-full bg-[var(--color-brand)]"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}

export function BillingStatusWidget({ data }) {
  if (!data) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-text)]">{data.planName}</p>
        <p className="text-xl font-semibold text-[var(--color-text)] tabular-nums">
          {data.monthlyRunRate}
          <span className="ml-1 text-xs font-normal text-[var(--color-text-muted)]">/ month</span>
        </p>
        <p className="text-xs text-[var(--color-text-secondary)]">
          Next invoice: {data.nextInvoiceDate}
        </p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Badge tone="success">{data.status}</Badge>
        <Link
          to="/billing"
          className="text-xs font-medium text-[var(--color-brand-text)] hover:underline"
        >
          Manage billing
        </Link>
      </div>
    </div>
  );
}

export function SecurityAlertsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.alerts}
      emptyText="No active security alerts."
      renderItem={(alert) => (
        <li key={alert.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{alert.title}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">{alert.detail}</p>
          </div>
          <Badge tone={alert.severity === 'warning' ? 'warning' : 'info'}>{alert.severity}</Badge>
        </li>
      )}
    />
  );
}

export function PortfolioRagWidget({ data }) {
  return (
    <CompactRowList
      items={data?.projects}
      emptyText="No projects currently in your portfolio view."
      renderItem={(proj) => (
        <li key={proj.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div className="min-w-0">
            <Link
              to={`/projects/${proj.id}/overview`}
              className="truncate text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-brand-text)] hover:underline"
            >
              {proj.code} — {proj.name}
            </Link>
            <p className="text-xs text-[var(--color-text-muted)]">
              {proj.portfolio} · Target {proj.targetDate}
            </p>
          </div>
          <RagBadge rag={proj.rag} />
        </li>
      )}
    />
  );
}

export function PendingInvitesWidget({ data }) {
  return (
    <CompactRowList
      items={data?.invites}
      emptyText="All invitations have been accepted."
      renderItem={(inv) => (
        <li key={inv.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{inv.email}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Role: {inv.orgRole} · {formatExpiry(inv.inviteExpiresAt)}
            </p>
          </div>
          <Link
            to="/admin/people"
            className="text-xs font-medium text-[var(--color-brand-text)] hover:underline"
          >
            Review
          </Link>
        </li>
      )}
    />
  );
}

export function IntegrationsStatusWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      renderItem={(item) => (
        <li key={item.name} className="flex items-center justify-between gap-2 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{item.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">Sync: {item.lastSync}</p>
          </div>
          <Badge tone={item.status === 'Action needed' ? 'warning' : 'success'}>
            {item.status}
          </Badge>
        </li>
      )}
    />
  );
}

export function RecentAuditEventsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.events}
      emptyText="No recent security or permission events."
      renderItem={(ev) => (
        <li key={ev.id} className="py-2.5 first:pt-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--color-text)]">{ev.action}</span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {formatRelativeTime(ev.timestamp)}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
            {ev.actorName} on {ev.target} — {ev.details}
          </p>
        </li>
      )}
    />
  );
}
