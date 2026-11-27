import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  FilterBar,
  PageSkeleton,
  SearchInput,
} from '@/components/common';
import { InviteModal } from '@/components/people/InviteModal';
import { RoleDropdown } from '@/components/people/RoleDropdown';
import { ORG_ROLES, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { Can, formatRate, formatLeaveReason, usePermissions } from '@/permissions';
import {
  deactivateOrgUser,
  fetchOrgUsers,
  fetchRoles,
  reactivateOrgUser,
  resendUserInvite,
  updateUserOrgRole,
} from '@/services';
import { formatRelativeTime } from '@/utils';

const STATUS_TONE = {
  active: 'success',
  invited: 'warning',
  deactivated: 'neutral',
};

/**
 * P2-01: Admin -> People.
 * Accessible to Owner, Admin, PMO (read-only), Resource Manager.
 * Sensitive financial/comp columns appear only if the server serializer includes them (§5.6).
 */
export function PeoplePage() {
  const { user: currentUser, isPreviewMode } = useAuth();
  const { can } = usePermissions();
  const queryClient = useQueryClient();

  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [bulkRoleTarget, setBulkRoleTarget] = useState('member');

  const usersQuery = useQuery({
    queryKey: ['org-users', roleFilter, statusFilter, search, currentUser?.id],
    queryFn: () => fetchOrgUsers({ role: roleFilter, status: statusFilter, search }),
  });

  const rolesQuery = useQuery({
    queryKey: ['org-roles-all'],
    queryFn: () => fetchRoles(),
  });

  const rows = usersQuery.data?.users || [];
  const canAssignOwner = can('roles.assign.owner');
  const orgRoleOptions = useMemo(() => {
    const all = rolesQuery.data?.roles || [];
    const customOrg = all.filter((r) => r.type === 'org' && !r.isSystem);
    return [
      ...ORG_ROLES.map((r) => ({ id: r.key, name: r.label })),
      ...customOrg,
    ].filter((opt) => canAssignOwner || opt.id !== 'owner');
  }, [rolesQuery.data, canAssignOwner]);

  const roleChangeMutation = useMutation({
    mutationFn: ({ userId, orgRole }) => updateUserOrgRole(userId, orgRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-users'] });
      toast.success('Organisation role updated');
    },
    onError: (err) => {
      toast.error(err.message); // Surfaces R01 "Transfer ownership first."
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (userId) => deactivateOrgUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-users'] });
      setConfirmDeactivate(null);
      setSelectedIds([]);
      toast.success('User deactivated and active sessions ended');
    },
    onError: (err) => {
      toast.error(err.message);
      setConfirmDeactivate(null);
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (userId) => reactivateOrgUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-users'] });
      toast.success('User account reactivated');
    },
    onError: (err) => toast.error(err.message),
  });

  const resendMutation = useMutation({
    mutationFn: (userId) => resendUserInvite(userId),
    onSuccess: () => toast.success('7-day invite link re-sent'),
    onError: (err) => toast.error(err.message),
  });

  const canAssignRoles = can('roles.assign.org') && !isPreviewMode;
  const canDeactivate = can('members.deactivate') && !isPreviewMode;

  // Check if API sent any financial/comp columns (§5.6 defense-in-depth: never render empty columns)
  const hasCostRate = rows.some((r) => r.costRate !== undefined);
  const hasBillingRate = rows.some((r) => r.billingRate !== undefined);
  const hasSalary = rows.some((r) => r.salary !== undefined);

  const columns = [
    {
      key: 'name',
      header: 'Person',
      sortable: true,
      exportValue: (r) => `${r.name} (${r.email})`,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} size="md" />
          <div>
            <p className="font-medium text-[var(--color-text)]">{r.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'orgRole',
      header: 'Org role',
      sortable: true,
      exportValue: (r) => ROLE_LABELS[r.orgRole] || r.orgRole,
      render: (r) =>
        canAssignRoles && !['client', 'guest', 'auditor'].includes(r.orgRole) ? (
          <RoleDropdown
            value={r.orgRole}
            options={orgRoleOptions}
            ariaLabel={`Organisation role for ${r.name}`}
            onChange={(nextRole) => roleChangeMutation.mutate({ userId: r.id, orgRole: nextRole })}
          />
        ) : (
          <Badge tone="neutral">{ROLE_LABELS[r.orgRole] || r.orgRole}</Badge>
        ),
    },
    {
      key: 'projectsCount',
      header: 'Projects',
      align: 'right',
      sortable: true,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => <Badge tone={STATUS_TONE[r.status] || 'neutral'}>{r.status}</Badge>,
    },
    {
      key: 'lastActiveAt',
      header: 'Last active',
      sortable: true,
      exportValue: (r) => formatRelativeTime(r.lastActiveAt),
      render: (r) => (
        <span className="text-xs text-[var(--color-text-secondary)]">
          {formatRelativeTime(r.lastActiveAt)}
          {r.leaveReason ? ` · Leave: ${formatLeaveReason(r.leaveReason)}` : ''}
        </span>
      ),
    },
    ...(hasCostRate
      ? [
          {
            key: 'costRate',
            header: 'Cost rate / hr',
            align: 'right',
            sortable: true,
            exportValue: (r) => formatRate(r.costRate) || '',
            render: (r) => formatRate(r.costRate),
          },
        ]
      : []),
    ...(hasBillingRate
      ? [
          {
            key: 'billingRate',
            header: 'Billing rate / hr',
            align: 'right',
            sortable: true,
            exportValue: (r) => formatRate(r.billingRate) || '',
            render: (r) => formatRate(r.billingRate),
          },
        ]
      : []),
    ...(hasSalary
      ? [
          {
            key: 'salary',
            header: 'Comp / Grade',
            exportable: true,
            exportValue: (r) => (r.salary ? `${r.salary} (${r.grade})` : ''),
            render: (r) =>
              r.salary ? (
                <div className="text-xs">
                  <p className="font-medium tabular-nums">{r.salary}</p>
                  <p className="text-[var(--color-text-muted)]">
                    {r.grade} · {r.costCentre}
                  </p>
                </div>
              ) : null,
          },
        ]
      : []),
    {
      key: 'actions',
      header: 'Actions',
      exportable: false,
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          {r.status === 'invited' && can('members.invite') && !isPreviewMode ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => resendMutation.mutate(r.id)}
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Resend
            </Button>
          ) : null}
          {r.status === 'active' && canDeactivate ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmDeactivate(r)}
            >
              Deactivate
            </Button>
          ) : null}
          {r.status === 'deactivated' && canDeactivate ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => reactivateMutation.mutate(r.id)}
            >
              Reactivate
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const activeFilters = [
    ...(roleFilter
      ? [
          {
            key: 'role',
            label: 'Role',
            valueLabel: ROLE_LABELS[roleFilter] || roleFilter,
            onClear: () => setRoleFilter(''),
          },
        ]
      : []),
    ...(statusFilter
      ? [
          {
            key: 'status',
            label: 'Status',
            valueLabel: statusFilter,
            onClear: () => setStatusFilter(''),
          },
        ]
      : []),
  ];

  const handleBulkDeactivate = async () => {
    for (const id of selectedIds) {
      await deactivateMutation.mutateAsync(id).catch(() => null);
    }
    setSelectedIds([]);
  };

  const handleBulkRoleChange = async () => {
    for (const id of selectedIds) {
      await roleChangeMutation.mutateAsync({ userId: id, orgRole: bulkRoleTarget }).catch(() => null);
    }
    setSelectedIds([]);
  };

  if (usersQuery.isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">People</h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Manage organisation members, invitations, and role assignments. Financial and leave fields follow §5.6 visibility.
          </p>
        </div>

        <Can permission="members.invite">
          {!isPreviewMode ? (
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Invite people
            </Button>
          ) : null}
        </Can>
      </div>

      <FilterBar
        activeFilters={activeFilters}
        onClearAll={() => {
          setRoleFilter('');
          setStatusFilter('');
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search people by name or email..."
          className="w-full sm:w-72"
        />

        <div>
          <label htmlFor="people-role-filter" className="sr-only">
            Filter by role
          </label>
          <select
            id="people-role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
          >
            <option value="">All roles</option>
            {ORG_ROLES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
            <option value="client">Client</option>
            <option value="guest">Guest</option>
            <option value="auditor">Auditor</option>
          </select>
        </div>

        <div>
          <label htmlFor="people-status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="people-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="deactivated">Deactivated</option>
          </select>
        </div>
      </FilterBar>

      {selectedIds.length > 0 && (canAssignRoles || canDeactivate) ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-brand-border)] bg-[var(--color-brand-subtle)] px-4 py-2.5">
          <span className="text-sm font-medium text-[var(--color-brand-text)] tabular-nums">
            {selectedIds.length} user(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {canAssignRoles ? (
              <>
                <RoleDropdown
                  value={bulkRoleTarget}
                  options={orgRoleOptions}
                  onChange={setBulkRoleTarget}
                  ariaLabel="Bulk role selection"
                />
                <Button size="sm" variant="secondary" onClick={handleBulkRoleChange}>
                  Apply role
                </Button>
              </>
            ) : null}
            {canDeactivate ? (
              <Button size="sm" variant="danger" onClick={handleBulkDeactivate}>
                Deactivate selected
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      <DataTable
        caption="Organisation people directory"
        columns={columns}
        rows={rows}
        selectable={canAssignRoles || canDeactivate}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        exportFilename="planiq-people-visible.csv"
      />

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        onClose={() => setConfirmDeactivate(null)}
        onConfirm={() => deactivateMutation.mutate(confirmDeactivate.id)}
        title={`Deactivate ${confirmDeactivate?.name}?`}
        message="Active sessions end within 60 seconds, connected bot/API tokens are revoked, and open tasks are flagged 'Owner inactive' to Project Managers (R03)."
        confirmLabel="Deactivate user"
        isPending={deactivateMutation.isPending}
      />
    </div>
  );
}
