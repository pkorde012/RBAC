import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, LockKeyhole, ShieldCheck, Users } from 'lucide-react';
import { Avatar, Badge, Banner, Button } from '@/components/common';
import {
  APP_NAME,
  EXTERNAL_ROLES,
  ORG_ROLES,
  PROJECT_ROLES,
  ROLE_LABELS,
  USE_MOCK_API,
} from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils';

const TABS = [
  { id: 'org', label: 'Organisation (7)', roles: ORG_ROLES },
  { id: 'project', label: 'Project roles (6)', roles: PROJECT_ROLES },
  { id: 'external', label: 'External portals (3)', roles: EXTERNAL_ROLES },
];

const PROJECT_EMAILS = {
  pm: 'aditi@meridianfin.io',
  lead: 'arjun@meridianfin.io',
  po: 'priya@meridianfin.io',
  contributor: 'devansh@meridianfin.io',
  qa: 'tanya@meridianfin.io',
  viewer: 'kavita@meridianfin.io',
};

export function LoginPage() {
  const { demoPersonas, login, switchDemoPersona, logoutReason } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPlan = searchParams.get('plan');
  const [email, setEmail] = useState('ananya@meridianfin.io');
  const [password, setPassword] = useState('demo-password');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('org');

  const routeAfterAuth = (userObj) => {
    if (userObj.orgRole === 'client') navigate('/portal/proj-core');
    else if (userObj.orgRole === 'guest') navigate('/my-tasks');
    else if (userObj.orgRole === 'auditor') navigate('/audit-log');
    else if (
      userObj.orgRole === 'member' &&
      ['u-pm', 'u-lead', 'u-po', 'u-contrib', 'u-qa', 'u-viewer'].includes(userObj.id)
    ) {
      navigate('/projects/proj-core/overview');
    } else {
      navigate('/home');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login({ email, password });
      routeAfterAuth(res.user);
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePersonaClick = async (persona) => {
    try {
      const res = await switchDemoPersona(persona.id);
      routeAfterAuth(res.user);
      toast.success(`Signed in as ${persona.name}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  const resolvePersonaForRole = (role) => {
    if (activeTab === 'project') {
      return demoPersonas.find((p) => p.email === PROJECT_EMAILS[role.key]);
    }
    return demoPersonas.find(
      (p) => p.orgRole === role.key && (role.key !== 'member' || p.id === 'u-member')
    );
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-8 text-[var(--color-text)] sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-sm font-bold text-white shadow-[var(--shadow-xs)]">
              PQ
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text)]">
                Sign in to {APP_NAME}
              </h1>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Portfolio delivery workspace with 16-role access control and field-level isolation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-4 text-xs font-medium text-[var(--color-text-secondary)] md:flex">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                16 system roles
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                5 isolated shells
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LockKeyhole className="h-3.5 w-3.5 text-[var(--color-brand)]" aria-hidden="true" />
                Server-enforced §5.6 fields
              </span>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Plans
            </Link>
          </div>
        </header>

        {selectedPlan ? (
          <Banner variant="info" title={`Selected plan: ${selectedPlan}`}>
            Sign in below with your workspace account or a demo role profile to continue on the{' '}
            <span className="font-semibold capitalize">{selectedPlan}</span> tier.
          </Banner>
        ) : null}

        {logoutReason ? (
          <Banner variant="danger" title="Session terminated">
            {logoutReason}
          </Banner>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col justify-between space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)] lg:col-span-5"
          >
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text)]">
                  Account credentials
                </h2>
                <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                  Use any seeded email or pick a role profile to explore.
                </p>
              </div>

              {error ? <Banner variant="danger">{error}</Banner> : null}

              <div>
                <label htmlFor="login-email" className="block text-sm font-medium">
                  Work email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm"
                />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in to workspace'}
              </Button>
            </div>

            <div className="border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-muted)]">
              Demo organisation: <span className="font-medium text-[var(--color-text-secondary)]">Meridian FinTech Systems</span> · Enterprise plan active
            </div>
          </form>

          {USE_MOCK_API ? (
            <section
              aria-label="16-role quick sign in"
              className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-xs)] lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">
                    Explore by role (16 seeded profiles)
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--color-text-secondary)]">
                    Select any category and click a role card to preview its exact menus, widgets, and visibility boundaries.
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Role categories"
                className="flex flex-wrap gap-1.5 border-b border-[var(--color-border)] pb-3"
              >
                {TABS.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-colors',
                        selected
                          ? 'bg-[var(--color-brand)] text-[var(--color-on-brand)]'
                          : 'bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {currentTabConfig.roles.map((role) => {
                  const persona = resolvePersonaForRole(role);
                  if (!persona) return null;
                  return (
                    <button
                      key={role.key}
                      type="button"
                      onClick={() => handlePersonaClick(persona)}
                      className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left transition-colors hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-subtle)]/35"
                    >
                      <Avatar name={persona.name} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--color-text)]">
                            {ROLE_LABELS[role.key] || role.label}
                          </span>
                          <Badge tone="brand">Launch</Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs font-medium text-[var(--color-text-secondary)]">
                          {persona.name}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--color-text-muted)]">
                          {role.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
