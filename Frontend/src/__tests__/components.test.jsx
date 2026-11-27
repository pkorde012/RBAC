import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SideNav } from '@/components/layout/SideNav';
import { AuthContext } from '@/context/authContextObject';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { MyAccessPage } from '@/pages/profile/MyAccessPage';
import { Can, ProtectedRoute } from '@/permissions';
import { GuestShell } from '@/shells/GuestShell';

function renderWithAuth(ui, { user, permissionsMap = {}, initialEntries = ['/'], seedQueries = [] }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  if (user) {
    client.setQueryData(['permissions', user.id, null, null], {
      permissions: permissionsMap,
      orgRole: user.orgRole,
      projectRole: null,
      planTier: 'enterprise',
      planRestrictedFeatures: [],
    });
  }

  for (const [key, data] of seedQueries) {
    client.setQueryData(key, data);
  }

  const authValue = {
    user,
    org: { id: 'org-1', name: 'Meridian FinTech Systems' },
    demoPersonas: [],
    isInitializing: false,
    logoutReason: null,
    previewRole: null,
    previewRoleId: null,
    isPreviewMode: false,
    login: vi.fn(),
    logout: vi.fn(),
    switchDemoPersona: vi.fn(),
    refreshPersonas: vi.fn(),
    hydrateSession: vi.fn(),
    enterPreviewMode: vi.fn(),
    exitPreviewMode: vi.fn(),
  };

  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('RBAC UI Gates & Screen Flows', () => {
  it('hides <Can> children completely when denied (§5.3 hide-not-grey)', () => {
    renderWithAuth(
      <div>
        <Can permission="story.delete" resource={{ createdBy: 'other', assigneeIds: [] }}>
          <button type="button">Delete story</button>
        </Can>
        <Can permission="story.create">
          <button type="button">New story</button>
        </Can>
      </div>,
      {
        user: { id: 'u-contrib', orgRole: 'member' },
        permissionsMap: { 'story.create': 'project', 'story.delete': 'own' },
      }
    );

    expect(screen.getByRole('button', { name: 'New story' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete story' })).toBeNull();
  });

  it('renders identical 404 NotFoundPage on denied <ProtectedRoute> (R07)', () => {
    renderWithAuth(
      <Routes>
        <Route
          path="/billing"
          element={
            <ProtectedRoute permission="billing.manage">
              <div>Billing secret</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      {
        user: { id: 'u-member', orgRole: 'member' },
        permissionsMap: { 'portfolio.view': 'own' },
        initialEntries: ['/billing'],
      }
    );

    expect(screen.queryByText('Billing secret')).toBeNull();
    expect(
      screen.getByText("This page doesn't exist or you don't have access.")
    ).toBeInTheDocument();
  });

  it('renders Request access button on NotFoundPage only when authenticated on a project route (P2-06)', () => {
    renderWithAuth(
      <Routes>
        <Route path="/projects/:id/overview" element={<NotFoundPage />} />
      </Routes>,
      {
        user: { id: 'u-contrib', orgRole: 'member' },
        initialEntries: ['/projects/proj-transit/overview'],
      }
    );

    expect(screen.getByRole('button', { name: 'Request access' })).toBeInTheDocument();
  });

  it('locks GuestShell cleanly with Access expired when guest invite has elapsed (§5.7)', () => {
    renderWithAuth(
      <Routes>
        <Route path="/my-tasks" element={<GuestShell />} />
      </Routes>,
      {
        user: {
          id: 'u-guest',
          name: 'Farhan Siddiqui (Guest)',
          orgRole: 'guest',
          expiresAt: '2025-01-01T00:00:00.000Z',
        },
        initialEntries: ['/my-tasks'],
      }
    );

    expect(screen.getByText('Access expired')).toBeInTheDocument();
  });

  it('renders MyAccessPage with org role, project roles, and R15 unlinked bot prompt (P2-08)', () => {
    renderWithAuth(<MyAccessPage />, {
      user: { id: 'u-member', orgRole: 'member' },
      seedQueries: [
        [
          ['my-access', 'u-member'],
          {
            orgRole: 'member',
            projectRoles: [
              {
                projectId: 'proj-merch',
                projectCode: 'MPV',
                projectName: 'Merchant Payouts v3',
                projectRole: 'contributor',
                addedAt: '2026-07-20',
              },
            ],
            linkedBots: { slack: false, teams: false, whatsapp: false },
          },
        ],
      ],
    });

    expect(screen.getByText('Merchant Payouts v3', { exact: false })).toBeInTheDocument();
    expect(screen.getAllByText('Link your account to use this.').length).toBe(3);
  });

  it('keeps SideNav fixed to viewport independently of main content scroll', () => {
    renderWithAuth(
      <SideNav
        collapsed={false}
        onToggleCollapse={vi.fn()}
        mobileOpen={false}
        onCloseMobile={vi.fn()}
      />,
      {
        user: { id: 'u-owner', orgRole: 'owner' },
        permissionsMap: { 'portfolio.view': 'all' },
      }
    );

    const aside = screen.getByLabelText('Primary sidebar');
    expect(aside.className).toContain('lg:fixed');
    expect(aside.className).toContain('lg:inset-y-0');
    expect(aside.className).toContain('lg:left-0');
  });
});
