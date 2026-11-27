import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Badge,
  Banner,
  Button,
  Modal,
  PageSkeleton,
  SlideOverDrawer,
} from '@/components/common';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import {
  ORG_PERMISSION_CATALOGUE,
  PROJECT_PERMISSION_CATALOGUE,
  SCOPES,
  usePermissions,
} from '@/permissions';
import {
  createCustomRole,
  deleteCustomRole,
  fetchRoles,
  updateCustomRole,
} from '@/services';

/**
 * P2-03: Admin -> Roles.
 * Lists 16 system roles + custom roles, lets Owner/Admin duplicate or edit custom roles,
 * enforces Professional (project-only) vs Enterprise (org+project) tiers,
 * omits restricted keys (§5.8), and supports "View as this role" read-only preview.
 */
export function RolesPage() {
  const { enterPreviewMode, previewRole, isPreviewMode } = useAuth();
  const { can, planTier } = usePermissions();
  const queryClient = useQueryClient();

  const [editingRole, setEditingRole] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [roleType, setRoleType] = useState('project');
  const [roleDescription, setRoleDescription] = useState('');
  const [permMap, setPermMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [replacementRoleId, setReplacementRoleId] = useState('contributor');

  const rolesQuery = useQuery({
    queryKey: ['org-roles-list'],
    queryFn: () => fetchRoles(),
  });

  const roles = rolesQuery.data?.roles || [];
  const systemRoles = roles.filter((r) => r.isSystem);
  const customRoles = roles.filter((r) => !r.isSystem);
  const canEditCustom = can('roles.custom.manage') && !isPreviewMode;

  const catalogue = useMemo(
    () => (roleType === 'org' ? ORG_PERMISSION_CATALOGUE : PROJECT_PERMISSION_CATALOGUE).filter(
      (item) => !item.restrictedFromCustom
    ),
    [roleType]
  );

  const openEditor = (baseRole = null, duplicate = false) => {
    if (baseRole) {
      setEditingRole(duplicate ? { isNew: true } : baseRole);
      setRoleName(duplicate ? `${baseRole.name} Copy` : baseRole.name);
      setRoleType(baseRole.type === 'org' ? 'org' : 'project');
      setRoleDescription(baseRole.description || '');
      setPermMap({ ...(baseRole.permissions || {}) });
    } else {
      setEditingRole({ isNew: true });
      setRoleName('');
      setRoleType('project');
      setRoleDescription('');
      setPermMap({});
    }
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingRole?.isNew
        ? createCustomRole(payload)
        : updateCustomRole(editingRole.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-roles-list'] });
      queryClient.invalidateQueries({ queryKey: ['permissions'] });
      setEditingRole(null);
      toast.success('Role saved and recorded in audit log');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, replacement }) => deleteCustomRole(id, replacement),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-roles-list'] });
      setDeleteTarget(null);
      toast.success('Custom role deleted');
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!roleName.trim()) {
      toast.error('Role name is required');
      return;
    }
    const cleanedPerms = Object.fromEntries(
      Object.entries(permMap).filter(([, scope]) => scope && scope !== 'none')
    );
    saveMutation.mutate({
      name: roleName.trim(),
      type: roleType,
      description: roleDescription.trim(),
      permissions: cleanedPerms,
    });
  };

  if (rolesQuery.isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            Roles &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            System roles are immutable and can be duplicated. Custom roles follow §5.8 caps and plan limits.
          </p>
        </div>

        {canEditCustom ? (
          <Button onClick={() => openEditor(null, true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create custom role
          </Button>
        ) : null}
      </div>

      {planTier === 'starter' ? (
        <Banner variant="warning" title="Custom roles unavailable on Starter plan">
          {EDGE_CASE_MESSAGES.R08_PLAN_DOWNGRADE} Upgrade to Professional (project roles) or Enterprise (org + project roles).
        </Banner>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          Custom roles ({customRoles.length})
        </h2>
        {customRoles.length === 0 ? (
          <p className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-muted)]">
            No custom roles created yet. Duplicate any system role below to start.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {customRoles.map((role) => (
              <div
                key={role.id}
                className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--color-text)]">{role.name}</span>
                      <Badge tone="brand">Custom · {role.type}</Badge>
                    </div>
                    <Badge tone="neutral">{role.userCount} users</Badge>
                  </div>
                  {role.description ? (
                    <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
                      {role.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => enterPreviewMode({ id: role.id, name: role.name })}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {previewRole?.id === role.id ? 'Previewing' : 'View as this role'}
                  </Button>
                  {canEditCustom ? (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => openEditor(role, false)}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setReplacementRoleId(role.type === 'org' ? 'member' : 'contributor');
                          setDeleteTarget(role);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                        Delete
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          System roles ({systemRoles.length})
        </h2>
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">PLAN IQ system roles</caption>
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Role
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Scope tier
                </th>
                <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]">
                  Assigned
                </th>
                <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {systemRoles.map((role) => (
                <tr key={role.id} className="h-12">
                  <td className="px-4 py-2 font-medium text-[var(--color-text)]">{role.name}</td>
                  <td className="px-4 py-2">
                    <Badge tone="neutral">{role.type}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-[var(--color-text-secondary)]">
                    {role.userCount}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => enterPreviewMode({ id: role.id, name: role.name })}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View as this role
                      </Button>
                      {canEditCustom && role.type !== 'external' && role.id !== 'owner' ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditor(role, true)}
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Duplicate
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <SlideOverDrawer
        open={Boolean(editingRole)}
        onClose={() => setEditingRole(null)}
        title={editingRole?.isNew ? 'Create custom role' : `Edit ${editingRole?.name}`}
        subtitle="org.delete, org.owner.transfer and billing.manage are permanently excluded from custom roles (§5.8)."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingRole(null)}>
              Cancel
            </Button>
            <Button type="submit" form="role-editor-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : 'Save role'}
            </Button>
          </>
        }
      >
        <form id="role-editor-form" onSubmit={handleSaveRole} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-role-name" className="block text-sm font-medium text-[var(--color-text)]">
                Role name
              </label>
              <input
                id="custom-role-name"
                type="text"
                required
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="e.g. Delivery Coordinator"
                className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="custom-role-type" className="block text-sm font-medium text-[var(--color-text)]">
                Role level
              </label>
              <select
                id="custom-role-type"
                value={roleType}
                disabled={!editingRole?.isNew}
                onChange={(e) => setRoleType(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm disabled:opacity-60"
              >
                <option value="project">Project role (max Project Manager)</option>
                <option value="org" disabled={planTier !== 'enterprise'}>
                  Organisation role (Enterprise only, max Admin)
                </option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="custom-role-desc" className="block text-sm font-medium text-[var(--color-text)]">
              Description
            </label>
            <input
              id="custom-role-desc"
              type="text"
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              placeholder="Summary of responsibilities for audit clarity"
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
            />
          </div>

          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
                <tr>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                    Permission key &amp; capability
                  </th>
                  <th scope="col" className="px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                    Scope
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {catalogue.map((perm) => (
                  <tr key={perm.key}>
                    <td className="px-3 py-2">
                      <p className="font-mono text-xs font-medium text-[var(--color-text)]">
                        {perm.key}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)]">{perm.description}</p>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        aria-label={`Scope for ${perm.key}`}
                        value={permMap[perm.key] || 'none'}
                        onChange={(e) =>
                          setPermMap((prev) => ({ ...prev, [perm.key]: e.target.value }))
                        }
                        className="h-8 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 text-xs"
                      >
                        {SCOPES.filter((s) => perm.allowedScopes.includes(s.value)).map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </form>
      </SlideOverDrawer>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete custom role "${deleteTarget?.name}"`}
        description={
          deleteTarget?.userCount > 0
            ? `${deleteTarget.userCount} user(s) currently hold this role. Choose a replacement role before deleting (§5.8 rule 5).`
            : 'No active users hold this role.'
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() =>
                deleteMutation.mutate({ id: deleteTarget.id, replacement: replacementRoleId })
              }
            >
              Delete custom role
            </Button>
          </>
        }
      >
        {deleteTarget?.userCount > 0 ? (
          <div>
            <label
              htmlFor="replacement-role-select"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Replacement role
            </label>
            <select
              id="replacement-role-select"
              value={replacementRoleId}
              onChange={(e) => setReplacementRoleId(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
            >
              {roles
                .filter((r) => r.id !== deleteTarget?.id && r.type === deleteTarget?.type)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
            </select>
          </div>
        ) : (
          <p className="text-sm text-[var(--color-text-secondary)]">
            This action is logged to the audit log.
          </p>
        )}
      </Modal>
    </div>
  );
}
