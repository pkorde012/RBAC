import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { Banner, Button, ChipInput, Modal } from '@/components/common';
import { EDGE_CASE_MESSAGES, PERSONAL_EMAIL_DOMAINS, PROJECT_ROLES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { fetchProjects, fetchRoles, sendOrgInvites } from '@/services';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function InviteModalForm({ defaultProjectId, onClose }) {
  const { isPreviewMode } = useAuth();
  const queryClient = useQueryClient();

  const [emails, setEmails] = useState([]);
  const [orgRole, setOrgRole] = useState('member');
  const [selectedProjectId, setSelectedProjectId] = useState(defaultProjectId);
  const [projectRole, setProjectRole] = useState('contributor');
  const [message, setMessage] = useState('');
  const [serverError, setServerError] = useState('');

  const rolesQuery = useQuery({
    queryKey: ['grantable-roles'],
    queryFn: () => fetchRoles({ grantable: true }),
  });

  const projectsQuery = useQuery({
    queryKey: ['invite-projects'],
    queryFn: () => fetchProjects(),
  });

  const grantableRoles = rolesQuery.data?.roles || [];
  const projects = projectsQuery.data?.projects || [];

  const isExternalInvite = ['client', 'guest', 'auditor'].includes(orgRole);
  const hasPersonalDomain = useMemo(() => {
    if (isExternalInvite) return false;
    return emails.some((em) => {
      const domain = em.split('@')[1]?.toLowerCase();
      return PERSONAL_EMAIL_DOMAINS.includes(domain);
    });
  }, [emails, isExternalInvite]);

  const invalidEmails = emails.filter((e) => !EMAIL_RE.test(e));

  const mutation = useMutation({
    mutationFn: sendOrgInvites,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['org-users'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-widgets-data'] });
      toast.success(`Sent ${res.invites?.length || emails.length} invite(s)`);
      onClose();
    },
    onError: (err) => {
      setServerError(err.message || 'Failed to send invites');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerError('');
    if (isPreviewMode) {
      toast.error('Cannot send invites while in read-only role preview');
      return;
    }
    if (emails.length === 0) {
      setServerError('Enter at least one valid email address.');
      return;
    }
    if (invalidEmails.length > 0) {
      setServerError(`Fix invalid email address: ${invalidEmails[0]}`);
      return;
    }
    mutation.mutate({
      emails,
      orgRole,
      projects: selectedProjectId ? [{ projectId: selectedProjectId, projectRole }] : [],
      message,
    });
  };

  return (
    <form id="invite-users-form" onSubmit={handleSubmit} className="space-y-4">
      {serverError ? (
        <Banner variant="danger" title="Unable to complete invite">
          {serverError}
        </Banner>
      ) : null}

      <ChipInput
        label="Email addresses"
        values={emails}
        onChange={setEmails}
        helpText="Press Enter, comma, or paste multiple emails at once."
      />

      {hasPersonalDomain ? (
        <Banner variant="warning" title="Personal email domain detected (R10)">
          {EDGE_CASE_MESSAGES.R10_PERSONAL_DOMAIN_WARNING}
        </Banner>
      ) : null}

      <div>
        <label htmlFor="invite-org-role" className="block text-sm font-medium text-[var(--color-text)]">
          Organisation / account role
        </label>
        <select
          id="invite-org-role"
          value={orgRole}
          onChange={(e) => setOrgRole(e.target.value)}
          className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
        >
          {grantableRoles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} ({r.type})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="invite-project" className="block text-sm font-medium text-[var(--color-text)]">
            Add to project (optional)
          </label>
          <select
            id="invite-project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
          >
            <option value="">No initial project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>
        </div>

        {selectedProjectId && !isExternalInvite ? (
          <div>
            <label htmlFor="invite-project-role" className="block text-sm font-medium text-[var(--color-text)]">
              Project role
            </label>
            <select
              id="invite-project-role"
              value={projectRole}
              onChange={(e) => setProjectRole(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
            >
              {PROJECT_ROLES.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="invite-message" className="block text-sm font-medium text-[var(--color-text)]">
          Personal message (optional)
        </label>
        <textarea
          id="invite-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Include onboarding context or project workspace links..."
          className="mt-1.5 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-2.5 text-sm text-[var(--color-text)]"
        />
      </div>

      <p className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Invite link expires in 7 days (§5.11 P2-02).
      </p>

      <div className="flex justify-end gap-2 border-t border-[var(--color-border)] pt-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending || isPreviewMode}>
          {mutation.isPending ? 'Sending...' : 'Send invites'}
        </Button>
      </div>
    </form>
  );
}

/**
 * P2-02: Invite users modal.
 */
export function InviteModal({ open, onClose, defaultProjectId = '' }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite users"
      description="Invite internal team members or scoped external collaborators. Role choices reflect what your role may grant."
      size="md"
    >
      {open ? <InviteModalForm defaultProjectId={defaultProjectId} onClose={onClose} /> : null}
    </Modal>
  );
}
