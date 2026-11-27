import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Badge, PageSkeleton } from '@/components/common';
import { EDGE_CASE_MESSAGES, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { fetchMyAccess } from '@/services';

/**
 * P2-08: My profile -> My access.
 * Read-only breakdown of the user's 1 org role + each project role + bot account links (R15).
 */
export function MyAccessPage() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ['my-access', user?.id],
    queryFn: fetchMyAccess,
    enabled: Boolean(user?.id),
  });

  if (query.isLoading) return <PageSkeleton />;

  const orgRole = query.data?.orgRole || user?.orgRole;
  const projectRoles = query.data?.projectRoles || [];
  const bots = query.data?.linkedBots || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
          My access &amp; roles
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Read-only view of your effective organisation role and per-project roles (§5.11 P2-08).
        </p>
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text)]">Organisation role</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <Badge tone="brand">{ROLE_LABELS[orgRole] || orgRole}</Badge>
          <span className="text-sm text-[var(--color-text-secondary)]">
            Every internal user holds one organisation role combined with per-project roles via the union rule (§5.1).
          </span>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--color-text)]">
          Project memberships ({projectRoles.length})
        </h2>
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Project roles held</caption>
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Project
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Project role
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Added
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {projectRoles.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
                    You do not hold explicit membership in any project yet.
                  </td>
                </tr>
              ) : (
                projectRoles.map((item) => (
                  <tr key={item.projectId} className="h-11">
                    <td className="px-4 py-2 font-medium">
                      <Link
                        to={`/projects/${item.projectId}/overview`}
                        className="text-[var(--color-brand-text)] hover:underline"
                      >
                        {item.projectCode} — {item.projectName}
                      </Link>
                    </td>
                    <td className="px-4 py-2">
                      <Badge tone="neutral">{ROLE_LABELS[item.projectRole] || item.projectRole}</Badge>
                    </td>
                    <td className="px-4 py-2 text-xs text-[var(--color-text-muted)] tabular-nums">
                      {item.addedAt}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <h2 className="text-base font-semibold text-[var(--color-text)]">
          Bot integrations (R15)
        </h2>
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          Slack, Microsoft Teams, and WhatsApp bots execute strictly under your linked PLAN IQ permissions.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { key: 'slack', name: 'Slack bot' },
            { key: 'teams', name: 'Microsoft Teams bot' },
            { key: 'whatsapp', name: 'WhatsApp bot' },
          ].map((bot) => (
            <div
              key={bot.key}
              className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
            >
              <span className="text-sm font-medium">{bot.name}</span>
              <Badge tone={bots[bot.key] ? 'success' : 'warning'}>
                {bots[bot.key] ? 'Linked' : EDGE_CASE_MESSAGES.R15_LINK_BOT_ACCOUNT}
              </Badge>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
