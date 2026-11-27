import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/common';
import { CompactRowList, StatPair } from '@/components/dashboard/WidgetPrimitives';
import { formatBudget } from '@/permissions';

export function RevenueVsCostWidget({ data }) {
  const rows = data?.rows || [];
  return (
    <div className="space-y-2">
      <p className="text-xs text-[var(--color-text-secondary)]">
        Recognised revenue vs delivery cost across active projects (₹ Lakhs).
      </p>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="project" tick={{ fontSize: 12, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="revenueLakhs" name="Revenue (₹L)" fill="#4338ca" radius={[4, 4, 0, 0]} />
            <Bar dataKey="costLakhs" name="Cost (₹L)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function UnbilledHoursWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatPair label="Unbilled hours" value={`${data.hours}h`} hint={`Across ${data.projectCount} projects`} />
      <StatPair label="Invoiceable value" value={data.estimatedValue} hint="Ready for billing run" />
    </div>
  );
}

export function TimesheetsPendingWidget({ data }) {
  if (!data) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      <StatPair label="Pending submissions" value={data.pendingCount} hint={`${data.totalHours}h logged`} />
      <StatPair label="Period lock cut-off" value={data.cutoffDate} hint="Finance period lock" />
    </div>
  );
}

export function BudgetOverrunsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.projects}
      emptyText="No projects currently above 70% budget alert threshold."
      renderItem={(p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{p.name}</p>
            <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {formatBudget(p.spent)} / {formatBudget(p.total)}
            </p>
          </div>
          <Badge tone={p.pct >= 100 ? 'danger' : 'warning'}>{p.pct}%</Badge>
        </li>
      )}
    />
  );
}

export function BenchWidget({ data }) {
  return (
    <CompactRowList
      items={data?.people}
      emptyText="Zero people currently under 50% allocated."
      renderItem={(person) => (
        <li key={person.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{person.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              Skills: {person.skills.join(', ') || 'General'}
            </p>
          </div>
          <Badge tone="info">{person.allocationPct}% allocated</Badge>
        </li>
      )}
    />
  );
}

export function OverAllocatedWidget({ data }) {
  return (
    <CompactRowList
      items={data?.people}
      emptyText="No over-allocated personnel."
      renderItem={(person) => (
        <li key={person.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <span className="text-sm font-medium text-[var(--color-text)]">{person.name}</span>
          <Badge tone="danger">{person.allocationPct}% capacity</Badge>
        </li>
      )}
    />
  );
}

export function UpcomingLeaveWidget({ data }) {
  return (
    <CompactRowList
      items={data?.entries}
      emptyText="No planned absences in the next 14 days."
      renderItem={(entry) => (
        <li key={entry.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{entry.name}</p>
            <p className="text-xs text-[var(--color-text-secondary)]">Reason: {entry.reason}</p>
          </div>
          <span className="shrink-0 text-xs font-medium text-[var(--color-text-muted)] tabular-nums">
            {entry.dates}
          </span>
        </li>
      )}
    />
  );
}

export function OpenStaffingRequestsWidget({ data }) {
  return (
    <CompactRowList
      items={data?.requests}
      emptyText="No open staffing requests."
      renderItem={(req) => (
        <li key={req.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{req.skill}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {req.project} · Requested by {req.requestedBy}
            </p>
          </div>
          <Badge tone="brand">{req.hoursPerWeek}h / wk</Badge>
        </li>
      )}
    />
  );
}
