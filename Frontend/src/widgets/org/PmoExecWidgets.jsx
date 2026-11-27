import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/common';
import { CompactRowList, RagBadge } from '@/components/dashboard/WidgetPrimitives';
import { formatBudget } from '@/permissions';

export function SlipPredictionWidget({ data }) {
  return (
    <CompactRowList
      items={data?.projects}
      emptyText="All tracked projects are forecasting on-time delivery."
      renderItem={(p) => (
        <li key={p.id} className="space-y-1 py-2.5 first:pt-0">
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/projects/${p.id}/overview`}
              className="text-sm font-medium text-[var(--color-text)] hover:underline"
            >
              {p.name}
            </Link>
            <Badge tone="danger">+{p.slipDays} days slip</Badge>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)]">{p.slipReason}</p>
        </li>
      )}
    />
  );
}

export function UtilisationByTeamWidget({ data }) {
  const teams = data?.teams || [];
  return (
    <div className="space-y-2">
      <p className="text-xs text-[var(--color-text-secondary)]">
        Average weekly capacity allocation across 4 delivery squads.
      </p>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={teams} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="team" tick={{ fontSize: 11, fill: '#475569' }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#475569' }} />
            <Tooltip />
            <Bar dataKey="utilisation" name="Utilisation %" fill="#4338ca" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function OpenRisksWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      renderItem={(r) => (
        <li key={r.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{r.title}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {r.project} · Owner: {r.owner}
            </p>
          </div>
          <Badge tone={r.severity === 'Critical' ? 'danger' : 'warning'}>{r.severity}</Badge>
        </li>
      )}
    />
  );
}

export function BudgetBurnTop5Widget({ data }) {
  return (
    <CompactRowList
      items={data?.projects}
      renderItem={(p) => (
        <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[var(--color-text)]">{p.name}</p>
            <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {formatBudget(p.budgetSpent)} of {formatBudget(p.budgetTotal)}
            </p>
          </div>
          <Badge tone={p.spentPct >= 100 ? 'danger' : p.spentPct >= 75 ? 'warning' : 'success'}>
            {p.spentPct}%
          </Badge>
        </li>
      )}
    />
  );
}

export function Top5RisksWidget({ data }) {
  return (
    <CompactRowList
      items={data?.items}
      renderItem={(r) => (
        <li key={r.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{r.title}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{r.project}</p>
          </div>
          <Badge tone={r.impact === 'High' ? 'danger' : 'warning'}>{r.impact}</Badge>
        </li>
      )}
    />
  );
}

export function MilestoneForecastWidget({ data }) {
  return (
    <CompactRowList
      items={data?.milestones}
      renderItem={(m) => (
        <li key={m.name} className="flex items-center justify-between gap-3 py-2.5 first:pt-0">
          <div>
            <p className="text-sm font-medium text-[var(--color-text)]">{m.name}</p>
            <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {m.project} · Target {m.target} · Forecast {m.forecast}
            </p>
          </div>
          <RagBadge
            rag={m.status === 'On track' ? 'green' : m.status === 'Slipping' ? 'red' : 'amber'}
          />
        </li>
      )}
    />
  );
}

export function AiWeeklySummaryWidget({ data }) {
  if (!data) return null;
  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-[var(--color-text)]">{data.summary}</p>
      <p className="text-xs text-[var(--color-text-muted)]">
        Scoped to portfolio aggregates only (§5.3) · {data.generatedAt}
      </p>
    </div>
  );
}
