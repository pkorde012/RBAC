import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Calendar, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, Button, Modal, PageSkeleton, SearchInput } from '@/components/common';
import { RagBadge } from '@/components/dashboard/WidgetPrimitives';
import { useAuth } from '@/hooks/useAuth';
import { Can, formatBudget } from '@/permissions';
import { createProject, fetchProjects } from '@/services';

export function ProjectListPage() {
  const { user, isPreviewMode } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [methodology, setMethodology] = useState('Scrum');

  const projectsQuery = useQuery({
    queryKey: ['projects-list', search, user?.id],
    queryFn: () => fetchProjects({ search }),
  });

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects-list'] });
      setCreateOpen(false);
      setName('');
      setCode('');
      toast.success('Project created — you have been assigned Project Manager (§5.4)');
    },
    onError: (err) => toast.error(err.message),
  });

  if (projectsQuery.isLoading) return <PageSkeleton />;

  const projects = projectsQuery.data?.projects || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            Projects
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Scoped strictly to your active memberships (§5.10 step 5). Direct links to restricted projects return 404 (R07).
          </p>
        </div>

        <Can permission="project.create">
          {!isPreviewMode ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New project
            </Button>
          ) : null}
        </Can>
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search accessible projects by name, key, or portfolio..."
        className="max-w-md"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.map((p) => {
          const pct =
            p.budgetTotal && p.budgetSpent !== undefined
              ? Math.min(100, Math.round((p.budgetSpent / p.budgetTotal) * 100))
              : null;
          return (
            <Link
              key={p.id}
              to={`/projects/${p.id}/overview`}
              className="group flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-brand)]"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-text)]">
                      {p.code}
                    </span>
                    <span className="truncate text-base font-semibold text-[var(--color-text)] group-hover:text-[var(--color-brand-text)]">
                      {p.name}
                    </span>
                  </div>
                  <RagBadge rag={p.rag} />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <span>{p.portfolio}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.methodology}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3 w-3 text-[var(--color-text-muted)]" aria-hidden="true" />
                    Target {p.targetDate}
                  </span>
                </div>

                {p.hasZeroPm ? <Badge tone="danger">No project manager (R05)</Badge> : null}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-3">
                {p.budgetTotal !== undefined ? (
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex justify-between text-xs text-[var(--color-text-muted)] tabular-nums">
                      <span>
                        Budget: {formatBudget(p.budgetSpent)} / {formatBudget(p.budgetTotal)}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                      <div
                        className={`h-full ${
                          pct >= 100
                            ? 'bg-[var(--color-rag-red)]'
                            : pct >= 75
                              ? 'bg-[var(--color-rag-amber)]'
                              : 'bg-[var(--color-brand)]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-[var(--color-text-muted)]">Open project workspace</span>
                )}

                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-colors group-hover:text-[var(--color-brand)]"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new project"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim() || createMutation.isPending}
              onClick={() => createMutation.mutate({ name: name.trim(), code: code.trim(), methodology })}
            >
              Create project
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="new-proj-name" className="block text-sm font-medium">
              Project name
            </label>
            <input
              id="new-proj-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Unified Treasury API"
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-proj-code" className="block text-sm font-medium">
              Project key
            </label>
            <input
              id="new-proj-code"
              type="text"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="UTA"
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-proj-method" className="block text-sm font-medium">
              Methodology
            </label>
            <select
              id="new-proj-method"
              value={methodology}
              onChange={(e) => setMethodology(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              <option value="Scrum">Scrum</option>
              <option value="Kanban">Kanban</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
