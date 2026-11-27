import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Modal, Button, Badge } from '@/components/common';
import { ORG_ROLES, PROJECT_ROLES, EXTERNAL_ROLES, ROLE_LABELS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { simulateEdgeCaseEvent } from '@/services';

const PROJECT_ROLE_PERSONA_EMAILS = {
  pm: 'aditi@meridianfin.io',
  lead: 'arjun@meridianfin.io',
  po: 'priya@meridianfin.io',
  contributor: 'devansh@meridianfin.io',
  qa: 'tanya@meridianfin.io',
  viewer: 'kavita@meridianfin.io',
};

export function DemoRoleSwitcherModal({ open, onClose }) {
  const { user, org, demoPersonas, switchDemoPersona, refreshPersonas, hydrateSession } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);

  const handleSwitchPersona = async (persona, targetRoute = '/') => {
    setBusyId(persona.id);
    try {
      await switchDemoPersona(persona.id);
      onClose();
      navigate(targetRoute);
      toast.success(`Signed in as ${persona.name}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleSimulate = async (action, extra = {}, successMsg = 'Simulation applied') => {
    try {
      await simulateEdgeCaseEvent(action, extra);
      await queryClient.invalidateQueries();
      await refreshPersonas();
      if (action === 'reset') {
        await hydrateSession();
        navigate('/');
      }
      toast.success(successMsg);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="PLAN IQ 16-Role & Edge-Case Sandbox"
      description="Switch instantly across all 16 RBAC roles or test edge cases (plan downgrades, R02 role change, R03 deactivation, guest expiry, 7-day invite tokens)."
      size="xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleSimulate('reset', {}, 'Demo workspace restored to initial seed')}
          >
            Reset demo data
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Organisation roles (7 system roles)
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ORG_ROLES.map((role) => {
              const persona = demoPersonas.find(
                (p) =>
                  p.orgRole === role.key &&
                  (role.key !== 'member' || p.id === 'u-member')
              );
              if (!persona) return null;
              const isCurrent = user?.id === persona.id;
              return (
                <button
                  key={role.key}
                  type="button"
                  disabled={busyId === persona.id}
                  onClick={() => handleSwitchPersona(persona, '/home')}
                  className="flex flex-col items-start gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-subtle)]/40"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {role.label}
                    </span>
                    {isCurrent ? <Badge tone="brand">Active</Badge> : null}
                  </div>
                  <span className="text-xs text-[var(--color-text-secondary)]">{persona.name}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {persona.status !== 'active' ? `Status: ${persona.status}` : 'Org landing -> /home'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Project roles (6 roles inside Core Banking Migration)
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECT_ROLES.map((role) => {
              const email = PROJECT_ROLE_PERSONA_EMAILS[role.key];
              const persona = demoPersonas.find((p) => p.email === email);
              if (!persona) return null;
              const isCurrent = user?.id === persona.id;
              return (
                <button
                  key={role.key}
                  type="button"
                  disabled={busyId === persona.id}
                  onClick={() => handleSwitchPersona(persona, '/projects/proj-core/overview')}
                  className="flex flex-col items-start gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-subtle)]/40"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {role.label}
                    </span>
                    {isCurrent ? <Badge tone="brand">Active</Badge> : null}
                  </div>
                  <span className="text-xs text-[var(--color-text-secondary)]">{persona.name}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    Lands on /projects/proj-core/overview
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            External roles (3 isolated shells)
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {EXTERNAL_ROLES.map((role) => {
              const persona = demoPersonas.find((p) => p.orgRole === role.key);
              if (!persona) return null;
              const isCurrent = user?.id === persona.id;
              const landing =
                role.key === 'client'
                  ? '/portal/proj-core'
                  : role.key === 'guest'
                    ? '/my-tasks'
                    : '/audit-log';
              return (
                <button
                  key={role.key}
                  type="button"
                  disabled={busyId === persona.id}
                  onClick={() => handleSwitchPersona(persona, landing)}
                  className="flex flex-col items-start gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-subtle)]/40"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text)]">
                      {role.label}
                    </span>
                    {isCurrent ? <Badge tone="brand">Active</Badge> : null}
                  </div>
                  <span className="text-xs text-[var(--color-text-secondary)]">{persona.name}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    Shell: {ROLE_LABELS[role.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">
            Edge-case &amp; flow simulators (R02–R08 &amp; Invites)
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {['enterprise', 'professional', 'starter'].map((tier) => (
              <Button
                key={tier}
                size="sm"
                variant={org?.planTier === tier ? 'primary' : 'secondary'}
                onClick={() =>
                  handleSimulate('set_plan', { planTier: tier }, `Plan changed to ${tier} (R08)`)
                }
              >
                Plan: {tier}
              </Button>
            ))}
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                handleSimulate('toggle_guest_expiry', {}, 'Toggled Guest Collaborator expiry state')
              }
            >
              Toggle Guest expiry
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                handleSimulate(
                  'promote_self_to_admin',
                  { userId: user?.id },
                  'Simulated mid-session role update (R02 — cache invalidated)'
                )
              }
            >
              Simulate mid-session role change (R02)
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() =>
                handleSimulate(
                  'deactivate_self',
                  { userId: user?.id },
                  'Deactivated current non-owner account (R03)'
                )
              }
            >
              Simulate self deactivation (R03)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onClose();
                navigate('/projects/proj-transit/overview');
              }}
            >
              Test 404 + Request Access (R07 / P2-06)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onClose();
                navigate('/accept-invite/inv-demo-valid');
              }}
            >
              Open valid invite flow
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onClose();
                navigate('/accept-invite/inv-demo-expired');
              }}
            >
              Open expired invite flow
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
