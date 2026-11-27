import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge, DataTable, PageSkeleton, SearchInput } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { fetchAuditLogs, fetchProjects } from '@/services';
import { formatRelativeTime } from '@/utils';

export function AuditLogPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const query = useQuery({
    queryKey: ['audit-logs', search, user?.id],
    queryFn: () => fetchAuditLogs({ search }),
  });

  if (query.isLoading) return <PageSkeleton />;
  const logs = query.data?.logs || [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">Audit log</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Immutable log of role updates, permission changes, invites, deactivations, and auditor inspections (§5.7).
        </p>
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search audit events, actor, or target..."
        className="max-w-md"
      />

      <DataTable
        caption="Organisation and in-scope project audit events"
        rows={logs}
        exportFilename="planiq-audit-log.csv"
        columns={[
          { key: 'action', header: 'Action', sortable: true },
          { key: 'actorName', header: 'Actor', sortable: true },
          { key: 'target', header: 'Target' },
          { key: 'details', header: 'Details' },
          { key: 'timestamp', header: 'Timestamp', render: (l) => formatRelativeTime(l.timestamp) },
        ]}
      />
    </div>
  );
}

export function AuditorProjectsPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['auditor-projects', user?.id],
    queryFn: () => fetchProjects(),
  });

  if (query.isLoading) return <PageSkeleton />;
  const projects = query.data?.projects || [];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[var(--color-text)]">Projects in audit scope</h1>
      <DataTable
        caption="Read-only projects in auditor scope"
        rows={projects}
        columns={[
          { key: 'code', header: 'Code' },
          { key: 'name', header: 'Project' },
          { key: 'portfolio', header: 'Portfolio' },
          { key: 'rag', header: 'Status', render: (p) => <Badge tone="neutral">{p.rag}</Badge> },
          { key: 'targetDate', header: 'Target date' },
        ]}
      />
    </div>
  );
}
