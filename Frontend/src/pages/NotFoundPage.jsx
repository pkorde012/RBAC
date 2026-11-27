import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ShieldQuestion } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/common';
import { EDGE_CASE_MESSAGES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { createAccessRequest } from '@/services';

/**
 * P2-06: Identical 404 Not Found page for non-existent and inaccessible resources (R07).
 * Offers Request Access only when user is authenticated on a URL containing a projectId segment.
 */
export function NotFoundPage({ projectId: explicitProjectId = null }) {
  const params = useParams();
  const { user } = useAuth();
  const [requested, setRequested] = useState(false);

  const projectId = explicitProjectId || params.id || params.projectId || null;
  const isInternal = user && !['client', 'guest', 'auditor'].includes(user.orgRole);

  const mutation = useMutation({
    mutationFn: () => createAccessRequest(projectId),
    onSuccess: () => {
      setRequested(true);
      toast.success('Access request sent to the Project Manager and Admins');
    },
    onError: (err) => {
      toast.error(err.message || 'Unable to submit access request');
    },
  });

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)]">
          <ShieldQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-semibold text-[var(--color-text-muted)]">HTTP 404</p>
        <h1 className="mt-1 text-xl font-semibold text-[var(--color-text)]">Page unavailable</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {EDGE_CASE_MESSAGES.R07_NOT_FOUND}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link to={user ? '/home' : '/login'}>
            <Button variant="secondary">Return to workspace</Button>
          </Link>

          {isInternal && projectId ? (
            <Button
              variant="primary"
              disabled={requested || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {requested ? 'Access requested' : mutation.isPending ? 'Sending...' : 'Request access'}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
