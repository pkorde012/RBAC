import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Avatar,
  Badge,
  Banner,
  Button,
  Modal,
  PageSkeleton,
} from '@/components/common';
import { RoleDropdown } from '@/components/people/RoleDropdown';
import { EDGE_CASE_MESSAGES, PROJECT_ROLES, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, usePermissions } from '@/permissions';
import {
  fetchProjectMembers,
  fetchRoles,
  inviteProjectMember,
  removeProjectMember,
  updateProjectMemberRole,
} from '@/services';
import { formatExpiry } from '@/utils';

/**
 * P2-04: Project -> Members tab.
 * PM gets full member + external management; Team Lead may manage Contributors/QA and invite Guests.
 * Enforces R05 zero-PM save protection client-side as well as server-side.
 */
export function ProjectMembersPage() {
  const { id: projectId } = useParams();
  const { isPreviewMode } = useAuth();
  const { can } = usePermissions(projectId);
  const queryClient = useQueryClient();

  const [addOrgOpen, setAddOrgOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedProjRole, setSelectedProjRole] = useState('contributor');

  const [extOpen, setExtOpen] = useState(false);
  const [extEmail, setExtEmail] = useState('');
  const [extName, setExtName] = useState('');
  const [extRole, setExtRole] = useState('guest');
  const [extExpiry, setExtExpiry] = useState(
    () => new Date(Date.now() + 90 * 86400_000).toISOString().slice(0, 10)
  );

  const membersQuery = useQuery({
    queryKey: ['project-members', projectId],
    queryFn: () => fetchProjectMembers(projectId),
  });

  const rolesQuery = useQuery({
    queryKey: ['project-roles-list'],
    queryFn: () => fetchRoles(),
  });

  const allMembers = membersQuery.data?.members || [];
  const availableOrgUsers = membersQuery.data?.availableOrgUsers || [];
  const internalMembers = allMembers.filter(
    (m) => !['client', 'guest', 'auditor'].includes(m.projectRole)
  );
  const externalMembers = allMembers.filter((m) =>
    ['client', 'guest', 'auditor'].includes(m.projectRole)
  );

  const pmCount = internalMembers.filter((m) => m.projectRole === 'pm').length;
  // Team Lead holds project.members.manage without project.settings.edit (limited to Contributor/QA & Guests)
  const isLimitedMemberManager = can('project.members.manage') && !can('project.settings.edit');

  const roleOptions = useMemo(() => {
    const customProject = (rolesQuery.data?.roles || []).filter(
      (r) => r.type === 'project' && !r.isSystem
    );
    const full = [...PROJECT_ROLES.map((r) => ({ id: r.key, name: r.label })), ...customProject];
    if (isLimitedMemberManager) {
      return full.filter((r) => ['contributor', 'qa'].includes(r.id));
    }
    return full;
  }, [rolesQuery.data, isLimitedMemberManager]);

  const invalidateMembers = () => {
    queryClient.invalidateQueries({ queryKey: ['project-members', projectId] });
    queryClient.invalidateQueries({ queryKey: ['project', projectId] });
  };

  const roleUpdateMutation = useMutation({
    mutationFn: ({ userId, payload }) => updateProjectMemberRole(projectId, userId, payload),
    onSuccess: () => {
      invalidateMembers();
      toast.success('Project member updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const removeMutation = useMutation({
    mutationFn: (userId) => removeProjectMember(projectId, userId),
    onSuccess: () => {
      invalidateMembers();
      toast.success('Member removed; open tasks queued under Needs owner (R04)');
    },
    onError: (err) => toast.error(err.message),
  });

  const inviteMutation = useMutation({
    mutationFn: (payload) => inviteProjectMember(projectId, payload),
    onSuccess: () => {
      invalidateMembers();
      setAddOrgOpen(false);
      setExtOpen(false);
      setExtEmail('');
      setExtName('');
      toast.success('Member added to project');
    },
    onError: (err) => toast.error(err.message),
  });

  const handleRoleChange = (member, nextRole) => {
    if (member.projectRole === 'pm' && nextRole !== 'pm' && pmCount <= 1) {
      toast.error(EDGE_CASE_MESSAGES.R05_CANNOT_REMOVE_LAST_PM);
      return;
    }
    roleUpdateMutation.mutate({ userId: member.userId, payload: { projectRole: nextRole } });
  };

  const handleRemove = (member) => {
    if (member.projectRole === 'pm' && pmCount <= 1) {
      toast.error(EDGE_CASE_MESSAGES.R05_CANNOT_REMOVE_LAST_PM);
      return;
    }
    removeMutation.mutate(member.userId);
  };

  if (membersQuery.isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            Project members
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Assign internal project roles or manage time-boxed external Client &amp; Guest collaborators (§5.7).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Can permission="project.members.manage">
            {!isPreviewMode ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSelectedUserId(availableOrgUsers[0]?.id || '');
                  setAddOrgOpen(true);
                }}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Add internal member
              </Button>
            ) : null}
          </Can>
          <Can permission="project.invite.external">
            {!isPreviewMode ? (
              <Button onClick={() => setExtOpen(true)}>Invite external</Button>
            ) : null}
          </Can>
        </div>
      </div>

      {pmCount === 0 ? (
        <Banner variant="danger" title="Zero Project Managers">
          {EDGE_CASE_MESSAGES.R05_NO_PM_BANNER} Assign at least one member as Project Manager.
        </Banner>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          Internal team ({internalMembers.length})
        </h2>
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Project internal members</caption>
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Member
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Project role
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Client-facing
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Added
                </th>
                <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {internalMembers.map((m) => {
                const canEditThisRow =
                  can('project.members.manage') &&
                  !isPreviewMode &&
                  (!isLimitedMemberManager || ['contributor', 'qa'].includes(m.projectRole));
                return (
                  <tr key={m.userId} className="h-12">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={m.name} size="sm" />
                        <div>
                          <p className="font-medium text-[var(--color-text)]">{m.name}</p>
                          <p className="text-xs text-[var(--color-text-muted)]">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      {canEditThisRow ? (
                        <RoleDropdown
                          value={m.projectRole}
                          options={roleOptions}
                          ariaLabel={`Project role for ${m.name}`}
                          onChange={(nextRole) => handleRoleChange(m, nextRole)}
                        />
                      ) : (
                        <Badge tone="neutral">{ROLE_LABELS[m.projectRole] || m.projectRole}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                        <input
                          type="checkbox"
                          disabled={!can('client.portal.configure') || isPreviewMode}
                          checked={Boolean(m.clientFacing)}
                          onChange={(e) =>
                            roleUpdateMutation.mutate({
                              userId: m.userId,
                              payload: { clientFacing: e.target.checked },
                            })
                          }
                          className="h-4 w-4 rounded-[var(--radius-sm)] accent-[var(--color-brand)]"
                        />
                        <span>Visible to clients</span>
                      </label>
                    </td>
                    <td className="px-4 py-2 text-xs text-[var(--color-text-muted)] tabular-nums">
                      {m.addedAt}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {canEditThisRow ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Remove ${m.name}`}
                          onClick={() => handleRemove(m)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          External collaborators — Clients, Guests &amp; Auditors ({externalMembers.length})
        </h2>
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">External project collaborators</caption>
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  External user
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  External role
                </th>
                <th scope="col" className="px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Access expiry
                </th>
                <th scope="col" className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {externalMembers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
                    No Clients, Guests, or Auditors added to this project.
                  </td>
                </tr>
              ) : (
                externalMembers.map((m) => (
                  <tr key={m.userId} className="h-12">
                    <td className="px-4 py-2">
                      <p className="font-medium text-[var(--color-text)]">{m.name}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{m.email}</p>
                    </td>
                    <td className="px-4 py-2">
                      <Badge tone="brand">{ROLE_LABELS[m.projectRole] || m.projectRole}</Badge>
                    </td>
                    <td className="px-4 py-2 text-xs text-[var(--color-text-secondary)]">
                      {m.projectRole === 'guest' && can('project.invite.external') && !isPreviewMode ? (
                        <input
                          type="date"
                          aria-label={`Expiry date for ${m.name}`}
                          value={m.expiresAt ? m.expiresAt.slice(0, 10) : ''}
                          onChange={(e) =>
                            roleUpdateMutation.mutate({
                              userId: m.userId,
                              payload: { expiresAt: new Date(e.target.value).toISOString() },
                            })
                          }
                          className="h-8 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] px-2 text-xs"
                        />
                      ) : (
                        formatExpiry(m.expiresAt)
                      )}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {can('project.members.manage') && !isPreviewMode ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Remove ${m.name}`}
                          onClick={() => handleRemove(m)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--color-danger)]" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={addOrgOpen}
        onClose={() => setAddOrgOpen(false)}
        title="Add internal organisation member"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOrgOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!selectedUserId || inviteMutation.isPending}
              onClick={() =>
                inviteMutation.mutate({ userId: selectedUserId, projectRole: selectedProjRole })
              }
            >
              Add member
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="add-org-user" className="block text-sm font-medium text-[var(--color-text)]">
              Organisation user
            </label>
            <select
              id="add-org-user"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              {availableOrgUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="add-org-role" className="block text-sm font-medium text-[var(--color-text)]">
              Project role
            </label>
            <select
              id="add-org-role"
              value={selectedProjRole}
              onChange={(e) => setSelectedProjRole(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              {roleOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        open={extOpen}
        onClose={() => setExtOpen(false)}
        title="Invite external collaborator"
        description="External roles do not consume paid seats and remain strictly isolated to this project (§5.7)."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExtOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!extEmail.trim() || inviteMutation.isPending}
              onClick={() =>
                inviteMutation.mutate({
                  email: extEmail.trim(),
                  name: extName.trim(),
                  projectRole: extRole,
                  expiresAt: extRole === 'guest' ? new Date(extExpiry).toISOString() : null,
                })
              }
            >
              Send external invite
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="ext-name" className="block text-sm font-medium">
              Full name
            </label>
            <input
              id="ext-name"
              type="text"
              value={extName}
              onChange={(e) => setExtName(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ext-email" className="block text-sm font-medium">
              Email address
            </label>
            <input
              id="ext-email"
              type="email"
              required
              value={extEmail}
              onChange={(e) => setExtEmail(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ext-role" className="block text-sm font-medium">
              External role
            </label>
            <select
              id="ext-role"
              value={extRole}
              onChange={(e) => setExtRole(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            >
              <option value="guest">Guest Collaborator (shared tasks only)</option>
              {!isLimitedMemberManager ? <option value="client">Client (Client Portal only)</option> : null}
            </select>
          </div>
          {extRole === 'guest' ? (
            <div>
              <label htmlFor="ext-expiry" className="block text-sm font-medium">
                Access expiry date (default 90 days)
              </label>
              <input
                id="ext-expiry"
                type="date"
                value={extExpiry}
                onChange={(e) => setExtExpiry(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
