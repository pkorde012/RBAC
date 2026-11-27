import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Badge, Banner, Button, PageSkeleton } from '@/components/common';
import { APP_NAME, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { acceptInviteToken, validateInviteToken } from '@/services';
import { formatExpiry } from '@/utils';

export function AcceptInvitePage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { switchDemoPersona } = useAuth();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const inviteQuery = useQuery({
    queryKey: ['invite-token', token],
    queryFn: () => validateInviteToken(token),
    retry: false,
  });

  const acceptMutation = useMutation({
    mutationFn: () => acceptInviteToken(token, { name, password }),
    onSuccess: async (res) => {
      await switchDemoPersona(res.user.id);
      toast.success(`Welcome to ${APP_NAME}`);
      if (res.user.orgRole === 'client') navigate(`/portal/${inviteQuery.data?.invite?.projectId || 'proj-core'}`);
      else if (res.user.orgRole === 'guest') navigate('/my-tasks');
      else if (res.user.orgRole === 'auditor') navigate('/audit-log');
      else navigate('/home');
    },
    onError: (err) => toast.error(err.message),
  });

  if (inviteQuery.isLoading) return <PageSkeleton />;

  const invite = inviteQuery.data?.invite;
  const expired = inviteQuery.data?.expired;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4 py-10">
      <div className="w-full max-w-md space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-xs font-bold text-white">
            PQ
          </div>
          <h1 className="text-xl font-semibold text-[var(--color-text)]">
            Accept {APP_NAME} invitation
          </h1>
        </div>

        {inviteQuery.isError || !invite ? (
          <Banner variant="danger" title="Invitation not found">
            This invite link is invalid or has been revoked. Contact your administrator.
          </Banner>
        ) : expired ? (
          <Banner variant="danger" title="Invitation expired (7-day window)">
            This invitation for <strong>{invite.email}</strong> expired on{' '}
            {formatExpiry(invite.expiresAt)}. Ask an Admin to resend your invite in Admin → People.
          </Banner>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              acceptMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 text-sm">
              <p className="font-medium text-[var(--color-text)]">
                {inviteQuery.data?.orgName}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                Email: {invite.email}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="brand">
                  Role: {ROLE_LABELS[invite.orgRole] || invite.orgRole}
                </Badge>
                {invite.projectRole ? (
                  <Badge tone="info">Project role: {ROLE_LABELS[invite.projectRole]}</Badge>
                ) : null}
              </div>
              {invite.message ? (
                <p className="mt-2 border-t border-[var(--color-border)] pt-2 text-xs italic text-[var(--color-text-secondary)]">
                  "{invite.message}"
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="invite-full-name" className="block text-sm font-medium">
                Your full name
              </label>
              <input
                id="invite-full-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rhea D'Souza"
                className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="invite-password" className="block text-sm font-medium">
                Create password
              </label>
              <input
                id="invite-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>

            <Button type="submit" className="w-full" disabled={acceptMutation.isPending}>
              {acceptMutation.isPending ? 'Joining workspace...' : 'Accept invite & sign in'}
            </Button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="text-xs font-medium text-[var(--color-brand-text)] hover:underline">
            Return to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
