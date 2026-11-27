import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Button, DataTable, Modal, PageSkeleton } from '@/components/common';
import { PROJECT_ROLES } from '@/constants';
import { approveAccessRequest, fetchAccessRequests, rejectAccessRequest } from '@/services';
import { formatRelativeTime } from '@/utils';

/**
 * P2-07: Access request inbox (Org Admin console & Project PM scope).
 */
export function AccessRequestsPage({ scopeProjectOnly = false }) {
  const { id: routeProjectId } = useParams();
  const projectId = scopeProjectOnly ? routeProjectId : '';
  const queryClient = useQueryClient();

  const [approveTarget, setApproveTarget] = useState(null);
  const [selectedRole, setSelectedRole] = useState('contributor');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const requestsQuery = useQuery({
    queryKey: ['access-requests', projectId],
    queryFn: () => fetchAccessRequests({ projectId }),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, role }) => approveAccessRequest(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['access-requests'] });
      setApproveTarget(null);
      toast.success('Access approved and project membership granted');
    },
    onError: (err) => toast.error(err.message),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => rejectAccessRequest(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['access-requests'] });
      setRejectTarget(null);
      setRejectReason('');
      toast.success('Access request rejected');
    },
    onError: (err) => toast.error(err.message),
  });

  if (requestsQuery.isLoading) return <PageSkeleton />;

  const rows = requestsQuery.data?.requests || [];

  const columns = [
    {
      key: 'requesterName',
      header: 'Requester',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-[var(--color-text)]">{r.requesterName}</p>
          <p className="text-xs text-[var(--color-text-muted)]">{r.requesterEmail}</p>
        </div>
      ),
    },
    { key: 'projectName', header: 'Project requested', sortable: true },
    {
      key: 'reason',
      header: 'Reason',
      render: (r) => <span className="text-xs text-[var(--color-text-secondary)]">{r.reason}</span>,
    },
    {
      key: 'createdAt',
      header: 'Requested',
      sortable: true,
      render: (r) => formatRelativeTime(r.createdAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge
          tone={r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}
        >
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Decision',
      align: 'right',
      exportable: false,
      render: (r) =>
        r.status === 'pending' ? (
          <div className="flex justify-end gap-1.5">
            <Button size="sm" onClick={() => setApproveTarget(r)}>
              Approve
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setRejectTarget(r)}>
              Reject
            </Button>
          </div>
        ) : (
          <span className="text-xs text-[var(--color-text-muted)]">
            {r.grantedRole ? `Granted: ${r.grantedRole}` : 'Closed'}
          </span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
          Access request inbox
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Review pending project access requests submitted from blocked pages (P2-07).
        </p>
      </div>

      <DataTable
        caption="Pending project access requests"
        columns={columns}
        rows={rows}
        emptyTitle="No access requests"
        emptyDescription="Requests appear here when internal members click Request access on a restricted project."
      />

      <Modal
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        title={`Approve access for ${approveTarget?.requesterName}`}
        description={`Select the project role to grant inside ${approveTarget?.projectName}.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproveTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={approveMutation.isPending}
              onClick={() => approveMutation.mutate({ id: approveTarget.id, role: selectedRole })}
            >
              Approve &amp; grant role
            </Button>
          </>
        }
      >
        <div>
          <label htmlFor="approve-role-select" className="block text-sm font-medium">
            Project role
          </label>
          <select
            id="approve-role-select"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          >
            {PROJECT_ROLES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject request from ${rejectTarget?.requesterName}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={rejectMutation.isPending}
              onClick={() => rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason })}
            >
              Reject request
            </Button>
          </>
        }
      >
        <div>
          <label htmlFor="reject-reason-input" className="block text-sm font-medium">
            Reason (optional)
          </label>
          <textarea
            id="reject-reason-input"
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-2.5 text-sm"
          />
        </div>
      </Modal>
    </div>
  );
}
