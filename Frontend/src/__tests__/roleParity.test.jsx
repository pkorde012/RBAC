import { describe, expect, it } from 'vitest';
import {
  createInitialStore,
  resolveEffectivePermissions,
} from '@/mocks/rbacData';
import {
  serializeProjectForViewer,
  serializeStoryForViewer,
  serializeUserForViewer,
} from '@/mocks/serializers';
import {
  ORG_DASHBOARD_REGISTRY,
  ORG_MENU,
  PROJECT_DASHBOARD_REGISTRY,
  PROJECT_MENU,
  evaluatePermission,
} from '@/permissions';
import { WIDGET_COMPONENTS } from '@/widgets';

const EXPECTED_ORG_MENUS = {
  owner: ['Home', 'Portfolio', 'Projects', 'People', 'Resources', 'Finance', 'Reports', 'AI Agents', 'Admin', 'Billing'],
  admin: ['Home', 'Projects', 'People', 'AI Agents', 'Admin'],
  pmo: ['Home', 'Portfolio', 'Projects', 'Resources', 'Reports', 'AI Agents'],
  exec: ['Home', 'Portfolio', 'Reports'],
  finance: ['Home', 'Projects', 'Finance', 'Reports'],
  resource: ['Home', 'People', 'Resources', 'Reports'],
  member: ['Home', 'My Work', 'Projects', 'Timesheet'],
};

const EXPECTED_PROJECT_MENUS = {
  pm: ['Overview', 'Board', 'Backlog', 'Sprints', 'Timeline', 'Files', 'Time', 'Budget', 'Client Portal', 'Reports', 'AI Agents', 'Members', 'Settings'],
  lead: ['Overview', 'Board', 'Backlog', 'Sprints', 'Timeline', 'Files', 'Time', 'Reports', 'AI Agents', 'Members'],
  po: ['Overview', 'Board', 'Backlog', 'Releases', 'Files', 'Reports'],
  contributor: ['Overview', 'Board', 'My Tasks', 'Files', 'Time'],
  qa: ['Overview', 'Board', 'Tests', 'Bugs', 'Files', 'Time'],
  viewer: ['Overview', 'Board', 'Timeline', 'Files', 'Reports'],
};

describe('Layer 2: §5.3 exact menu & dashboard parity across all roles', () => {
  const store = createInitialStore();

  for (const [orgRole, expectedLabels] of Object.entries(EXPECTED_ORG_MENUS)) {
    it(`renders exact §5.3 org left menu for ${orgRole}`, () => {
      const user = store.users.find((u) => u.orgRole === orgRole && (orgRole !== 'member' || u.id === 'u-member'));
      const resolved = resolveEffectivePermissions(user, null, store);
      const visible = ORG_MENU.filter((item) => {
        if (!item.permission) return true;
        if (!evaluatePermission(resolved.permissions, user, item.permission)) return false;
        if (item.disallowReadOnlyNav && resolved.permissions[item.permission] === 'read') return false;
        return true;
      }).map((item) => item.label);

      expect(visible).toEqual(expectedLabels);
    });
  }

  for (const [projRole, expectedLabels] of Object.entries(EXPECTED_PROJECT_MENUS)) {
    it(`renders exact §5.3 project menu inside proj-core for ${projRole}`, () => {
      const memberRecord = store.projectMembers.find(
        (m) => m.projectId === 'proj-core' && m.projectRole === projRole
      );
      const user = store.users.find((u) => u.id === memberRecord.userId);
      const resolved = resolveEffectivePermissions(user, 'proj-core', store);
      const visible = PROJECT_MENU.filter((item) => {
        if (!item.permission) return true;
        if (!evaluatePermission(resolved.permissions, user, item.permission)) return false;
        if (item.requireWriteNav && resolved.permissions[item.permission] === 'read') return false;
        return true;
      }).map((item) => item.label);

      expect(visible).toEqual(expectedLabels);
    });
  }

  it('maps every widget key in ORG & PROJECT registries 1:1 to a component', () => {
    for (const keys of Object.values(ORG_DASHBOARD_REGISTRY)) {
      for (const key of keys) {
        expect(WIDGET_COMPONENTS[key], `Missing org widget ${key}`).toBeDefined();
      }
    }
    for (const keys of Object.values(PROJECT_DASHBOARD_REGISTRY)) {
      for (const key of keys) {
        expect(WIDGET_COMPONENTS[key], `Missing project widget ${key}`).toBeDefined();
      }
    }
  });

  it('prevents tampered dashboard layouts from surfacing disallowed role widgets (P2-05)', () => {
    const allowed = ORG_DASHBOARD_REGISTRY.member;
    const tamperedSavedOrder = ['billingStatus', 'orgHealth', 'myTasksToday', 'mentions'];
    const filtered = tamperedSavedOrder.filter((k) => allowed.includes(k));
    expect(filtered).toEqual(['myTasksToday', 'mentions']);
  });
});

describe('R06 Union Rule & §5.6/§5.7 Serialization Security', () => {
  const store = createInitialStore();

  it('applies R06 union rule when Finance Manager holds Contributor on proj-merch', () => {
    const finUser = store.users.find((u) => u.id === 'u-finance');
    const resolved = resolveEffectivePermissions(finUser, 'proj-merch', store);
    expect(resolved.permissions['rates.edit']).toBe('all');
    expect(resolved.permissions['time.log']).toBe('project');
    expect(resolved.permissions['story.status.change']).toBe('own');
  });

  it('strips internal comments, hours breakdown, private tasks, and budgets for Client user (§5.6/§5.7)', () => {
    const client = store.users.find((u) => u.id === 'u-client');
    const resolved = resolveEffectivePermissions(client, 'proj-core', store);
    const project = store.projects.find((p) => p.id === 'proj-core');

    const safeProject = serializeProjectForViewer(project, resolved.permissions, client, store.projectMembers);
    expect(safeProject.budgetTotal).toBeUndefined();
    expect(safeProject.budgetSpent).toBeUndefined();

    const serializedStories = store.stories
      .filter((s) => s.projectId === 'proj-core')
      .map((s) => serializeStoryForViewer(s, resolved.permissions, client, store.projectMembers))
      .filter(Boolean);

    expect(serializedStories.every((s) => s.clientVisible)).toBe(true);
    expect(serializedStories.every((s) => s.internalComments === undefined)).toBe(true);
    expect(serializedStories.every((s) => s.hoursTotal === undefined)).toBe(true);
    expect(serializedStories.find((s) => s.id === 'st-103')).toBeUndefined();
    expect(serializedStories.find((s) => s.id === 'st-105')).toBeUndefined();
  });

  it('masks leave reason and strips cost/salary from non-Finance/non-Resource viewers', () => {
    const pmo = store.users.find((u) => u.id === 'u-pmo');
    const targetWithLeave = store.users.find((u) => u.id === 'u-viewer');
    const resolved = resolveEffectivePermissions(pmo, null, store);
    const serialized = serializeUserForViewer(targetWithLeave, resolved.permissions, pmo);
    expect(serialized.costRate).toBeUndefined();
    expect(serialized.salary).toBeUndefined();
    expect(serialized.leaveReason).toBe('Unavailable');
  });
});
