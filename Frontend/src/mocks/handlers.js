import { http, HttpResponse } from 'msw';
import { API_BASE_URL, EDGE_CASE_MESSAGES, PERSONAL_EMAIL_DOMAINS } from '@/constants';
import { buildWidgetsPayload } from './dashboardData';
import { createInitialStore, resolveEffectivePermissions } from './rbacData';
import {
  serializeNotificationForViewer,
  serializeProjectForViewer,
  serializeStoryForViewer,
  serializeTeamHealth,
  serializeTimeLogForViewer,
  serializeUserForViewer,
} from './serializers';

const STORE_KEY = 'planiq_msw_store_v1';

function loadStore() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback to clean seed
  }
  const initial = createInitialStore();
  window.localStorage.setItem(STORE_KEY, JSON.stringify(initial));
  return initial;
}

function saveStore(store) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

export function resetMockStore() {
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function getRequestUser(request, store) {
  const headerId = request.headers.get('X-PlanIQ-User-Id');
  const fallbackId = window.localStorage.getItem('planiq_active_user_id');
  const userId = headerId || fallbackId;
  if (!userId) return { error: HttpResponse.json({ message: 'Not authenticated' }, { status: 401 }) };
  const user = store.users.find((u) => u.id === userId);
  if (!user) return { error: HttpResponse.json({ message: 'Session invalid' }, { status: 401 }) };
  if (user.status === 'deactivated') {
    return { error: HttpResponse.json({ message: 'Your account has been deactivated.' }, { status: 401 }) };
  }
  return { user };
}

function userCanAccessProject(user, projectId, store) {
  if (['owner', 'admin', 'pmo', 'exec', 'finance'].includes(user.orgRole)) return true;
  if (user.orgRole === 'auditor') {
    return store.projectMembers.some((m) => m.projectId === projectId && m.userId === user.id);
  }
  return store.projectMembers.some((m) => m.projectId === projectId && m.userId === user.id);
}

function appendAudit(store, actor, action, target, projectId = null, details = '', beforeValue = '', afterValue = '') {
  store.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actorName: actor.name,
    actorEmail: actor.email,
    action,
    target,
    projectId,
    details,
    beforeValue,
    afterValue,
  });
}

function api(path) {
  return `${API_BASE_URL}${path}`;
}

export const handlers = [
  // Demo personas (non-sensitive summary for login / persona switcher)
  http.get(api('/auth/demo-personas'), () => {
    const store = loadStore();
    return HttpResponse.json({
      org: store.org,
      personas: store.users.map((u) => {
        const memberships = store.projectMembers.filter((m) => m.userId === u.id);
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          orgRole: u.orgRole,
          status: u.status,
          primaryProjectId: memberships[0]?.projectId || null,
          primaryProjectRole: memberships[0]?.projectRole || null,
        };
      }),
    });
  }),

  http.post(api('/auth/login'), async ({ request }) => {
    const store = loadStore();
    const body = await request.json();
    const user = store.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase());
    if (!user) {
      return HttpResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }
    if (user.status === 'deactivated') {
      return HttpResponse.json({ message: 'This account is deactivated.' }, { status: 401 });
    }
    return HttpResponse.json({ user, org: store.org });
  }),

  http.post(api('/auth/demo-switch'), async ({ request }) => {
    const store = loadStore();
    const { userId } = await request.json();
    const user = store.users.find((u) => u.id === userId);
    if (!user) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    if (user.status === 'deactivated') {
      return HttpResponse.json({ message: 'Account is deactivated.' }, { status: 401 });
    }
    user.lastActiveAt = new Date().toISOString();
    saveStore(store);
    return HttpResponse.json({ user, org: store.org });
  }),

  http.get(api('/auth/me'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    return HttpResponse.json({ user: auth.user, org: store.org });
  }),

  http.post(api('/auth/logout'), () => HttpResponse.json({ ok: true })),

  // 7-day invite link validation & acceptance (Flow 1)
  http.get(api('/invites/:token'), ({ params }) => {
    const store = loadStore();
    const invite = store.invites.find((i) => i.token === params.token);
    if (!invite) {
      return HttpResponse.json({ message: 'Invite not found or revoked.' }, { status: 404 });
    }
    const expired = new Date(invite.expiresAt).getTime() < Date.now() || invite.status === 'expired';
    return HttpResponse.json({ invite, expired, orgName: store.org.name });
  }),

  http.post(api('/invites/:token/accept'), async ({ params, request }) => {
    const store = loadStore();
    const invite = store.invites.find((i) => i.token === params.token);
    if (!invite || new Date(invite.expiresAt).getTime() < Date.now()) {
      return HttpResponse.json({ message: 'This invite link has expired (7-day limit).' }, { status: 400 });
    }
    const { name } = await request.json();
    let user = store.users.find((u) => u.email.toLowerCase() === invite.email.toLowerCase());
    if (!user) {
      user = {
        id: `u-${Date.now()}`,
        name: name || invite.email.split('@')[0],
        email: invite.email,
        orgRole: invite.orgRole,
        status: 'active',
        lastActiveAt: new Date().toISOString(),
        skills: [],
        allocationPct: 50,
      };
      store.users.push(user);
    } else {
      user.status = 'active';
      if (name) user.name = name;
      user.lastActiveAt = new Date().toISOString();
    }
    if (invite.projectId && invite.projectRole) {
      const exists = store.projectMembers.find(
        (m) => m.projectId === invite.projectId && m.userId === user.id
      );
      if (!exists) {
        store.projectMembers.push({
          projectId: invite.projectId,
          userId: user.id,
          projectRole: invite.projectRole,
          addedAt: new Date().toISOString().slice(0, 10),
          clientFacing: false,
        });
      }
    }
    invite.status = 'accepted';
    appendAudit(store, user, 'invite.accepted', user.email, invite.projectId, 'Accepted 7-day invite link');
    saveStore(store);
    return HttpResponse.json({ user, org: store.org });
  }),

  // Core RBAC resolution endpoint
  http.get(api('/me/permissions'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const previewRole = url.searchParams.get('previewRole');

    // R07: Return 404 when projectId is invalid or viewer lacks project membership (unless previewing)
    if (projectId && !previewRole) {
      const exists = store.projects.some((p) => p.id === projectId);
      if (!exists || !userCanAccessProject(auth.user, projectId, store)) {
        const wasRemoved = store.removedProjectAlerts.some(
          (a) => a.userId === auth.user.id && a.projectId === projectId
        );
        return HttpResponse.json(
          { message: EDGE_CASE_MESSAGES.R07_NOT_FOUND, removedFromProject: wasRemoved },
          { status: 404 }
        );
      }
    }

    const resolved = resolveEffectivePermissions(auth.user, projectId, store, previewRole);
    return HttpResponse.json(resolved);
  }),

  // P2-08 My profile -> My access
  http.get(api('/me/access'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const memberships = store.projectMembers
      .filter((m) => m.userId === auth.user.id)
      .map((m) => {
        const project = store.projects.find((p) => p.id === m.projectId);
        return {
          projectId: m.projectId,
          projectName: project?.name || m.projectId,
          projectCode: project?.code || '',
          projectRole: m.projectRole,
          addedAt: m.addedAt,
          expiresAt: m.expiresAt || null,
        };
      });

    return HttpResponse.json({
      orgRole: auth.user.orgRole,
      projectRoles: memberships,
      linkedBots: auth.user.linkedBots || { slack: false, teams: false, whatsapp: false },
    });
  }),

  // P2-05 Dashboard layout & widget data
  http.get(api('/me/dashboard-layout'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const url = new URL(request.url);
    const context = url.searchParams.get('context') || 'org';
    const projectId = url.searchParams.get('projectId') || 'none';
    const key = `${auth.user.id}:${context}:${projectId}`;
    return HttpResponse.json({ layout: store.dashboardLayouts[key] || null });
  }),

  http.put(api('/me/dashboard-layout'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const body = await request.json();
    const key = `${auth.user.id}:${body.context || 'org'}:${body.projectId || 'none'}`;
    store.dashboardLayouts[key] = {
      order: body.order || [],
      hidden: body.hidden || [],
    };
    saveStore(store);
    return HttpResponse.json({ layout: store.dashboardLayouts[key] });
  }),

  http.get(api('/dashboard/widgets'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const url = new URL(request.url);
    const context = url.searchParams.get('context') || 'org';
    const projectId = url.searchParams.get('projectId');
    const resolved = resolveEffectivePermissions(auth.user, projectId, store);
    const widgets = buildWidgetsPayload({
      context,
      projectId,
      store,
      user: auth.user,
      permissions: resolved.permissions,
    });
    return HttpResponse.json({ widgets });
  }),

  // P2-01 Admin -> People
  http.get(api('/org/users'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['people.directory.view']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const url = new URL(request.url);
    const roleFilter = url.searchParams.get('role') || '';
    const statusFilter = url.searchParams.get('status') || '';
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();

    const managedProjectIds = store.projectMembers
      .filter((m) => m.userId === auth.user.id && m.projectRole === 'pm')
      .map((m) => m.projectId);

    const rows = store.users
      .filter((u) => {
        if (roleFilter && u.orgRole !== roleFilter) return false;
        if (statusFilter && u.status !== statusFilter) return false;
        if (search && !`${u.name} ${u.email}`.toLowerCase().includes(search)) return false;
        return true;
      })
      .map((u) => ({
        ...serializeUserForViewer(u, resolved.permissions, auth.user, managedProjectIds),
        projectsCount: store.projectMembers.filter((m) => m.userId === u.id).length,
      }));

    return HttpResponse.json({ users: rows });
  }),

  http.patch(api('/org/users/:id/role'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['roles.assign.org']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const target = store.users.find((u) => u.id === params.id);
    if (!target) return HttpResponse.json({ message: 'User not found' }, { status: 404 });

    const { orgRole } = await request.json();

    // Admin cannot change to/from Owner (§5.4)
    if (auth.user.orgRole !== 'owner' && (target.orgRole === 'owner' || orgRole === 'owner')) {
      return HttpResponse.json(
        { message: 'Only an Owner can assign or change Owner roles.' },
        { status: 400 }
      );
    }

    // R01 Last Owner protection
    if (target.orgRole === 'owner' && orgRole !== 'owner') {
      const ownerCount = store.users.filter((u) => u.orgRole === 'owner' && u.status === 'active').length;
      if (ownerCount <= 1) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R01_LAST_OWNER }, { status: 400 });
      }
    }

    const prevRole = target.orgRole;
    target.orgRole = orgRole;
    appendAudit(store, auth.user, 'user.role.changed', target.email, null, 'Changed organisation role', prevRole, orgRole);
    saveStore(store);
    return HttpResponse.json({ user: target });
  }),

  http.post(api('/org/users/:id/deactivate'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['members.deactivate']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const target = store.users.find((u) => u.id === params.id);
    if (!target) return HttpResponse.json({ message: 'User not found' }, { status: 404 });

    // R01 Last Owner protection
    if (target.orgRole === 'owner') {
      const ownerCount = store.users.filter((u) => u.orgRole === 'owner' && u.status === 'active').length;
      if (ownerCount <= 1) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R01_LAST_OWNER }, { status: 400 });
      }
    }

    target.status = 'deactivated';
    if (target.linkedBots) {
      target.linkedBots = { slack: false, teams: false, whatsapp: false };
    }
    // R03: flag open tasks assigned to user as "Owner inactive"
    for (const story of store.stories) {
      if (story.assigneeIds.includes(target.id) && story.status !== 'done') {
        story.ownerInactive = true;
      }
    }
    // R11: pause scheduled AI actions configured by deactivated PM
    for (const ai of store.aiActions) {
      if (ai.actorUserId === target.id && ai.domain === 'schedule') {
        ai.pausedDueToPmLoss = true;
        ai.status = 'paused';
      }
    }
    appendAudit(store, auth.user, 'user.deactivated', target.email, null, 'Deactivated user and revoked sessions', 'active', 'deactivated');
    saveStore(store);
    return HttpResponse.json({ user: target });
  }),

  http.post(api('/org/users/:id/reactivate'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['members.deactivate']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }
    const target = store.users.find((u) => u.id === params.id);
    if (!target) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    target.status = 'active';
    for (const story of store.stories) {
      if (story.assigneeIds.includes(target.id)) {
        story.ownerInactive = false;
      }
    }
    appendAudit(store, auth.user, 'user.reactivated', target.email, null, 'Reactivated user account', 'deactivated', 'active');
    saveStore(store);
    return HttpResponse.json({ user: target });
  }),

  http.post(api('/org/users/:id/resend-invite'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const target = store.users.find((u) => u.id === params.id);
    if (!target) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    target.inviteExpiresAt = new Date(Date.now() + 7 * 86400_000).toISOString();
    appendAudit(store, auth.user, 'invite.resent', target.email, null, 'Extended 7-day invite link');
    saveStore(store);
    return HttpResponse.json({ ok: true, inviteExpiresAt: target.inviteExpiresAt });
  }),

  // P2-02 Org Invites
  http.post(api('/org/invites'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['members.invite']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const { emails = [], orgRole, projects = [], message = '' } = await request.json();
    const isExternalInvite = ['client', 'guest', 'auditor'].includes(orgRole);

    if (!isExternalInvite) {
      const currentInternalSeats = store.users.filter(
        (u) => u.status !== 'deactivated' && !['client', 'guest', 'auditor'].includes(u.orgRole)
      ).length;
      if (currentInternalSeats + emails.length > store.org.seatLimit) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R09_SEAT_LIMIT }, { status: 400 });
      }
      if (store.org.requireCompanyDomain) {
        const hasPersonal = emails.some((em) =>
          PERSONAL_EMAIL_DOMAINS.includes(em.split('@')[1]?.toLowerCase())
        );
        if (hasPersonal) {
          return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R10_DOMAIN_BLOCKED }, { status: 400 });
        }
      }
    }

    const createdInvites = [];
    for (const email of emails) {
      const token = `inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const newUser = {
        id: `u-inv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: email.split('@')[0],
        email,
        orgRole,
        status: 'invited',
        lastActiveAt: null,
        inviteExpiresAt: new Date(Date.now() + 7 * 86400_000).toISOString(),
        skills: [],
        allocationPct: 0,
      };
      store.users.push(newUser);
      for (const proj of projects) {
        store.projectMembers.push({
          projectId: proj.projectId,
          userId: newUser.id,
          projectRole: proj.projectRole,
          addedAt: new Date().toISOString().slice(0, 10),
          clientFacing: false,
        });
      }
      const invObj = {
        id: token,
        token,
        email,
        orgRole,
        projectId: projects[0]?.projectId || null,
        projectRole: projects[0]?.projectRole || null,
        message,
        expiresAt: newUser.inviteExpiresAt,
        status: 'pending',
      };
      store.invites.push(invObj);
      createdInvites.push(invObj);
      appendAudit(store, auth.user, 'member.invited', email, null, `Invited as ${orgRole} (expires in 7 days)`);
    }

    saveStore(store);
    return HttpResponse.json({ invites: createdInvites }, { status: 201 });
  }),

  // P2-03 Roles
  http.get(api('/org/roles'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const grantableOnly = url.searchParams.get('grantable') === 'true';

    let list = store.roles.map((role) => {
      const userCount =
        role.type === 'org' || role.type === 'external'
          ? store.users.filter((u) => u.orgRole === role.id && u.status !== 'deactivated').length
          : store.projectMembers.filter((m) => m.projectRole === role.id).length;
      return { ...role, userCount };
    });

    if (grantableOnly) {
      if (auth.user.orgRole === 'owner') {
        list = list.filter((r) => r.type === 'org' || r.type === 'external');
      } else if (auth.user.orgRole === 'admin') {
        list = list.filter((r) => (r.type === 'org' && r.id !== 'owner') || r.type === 'external');
      } else {
        // PMO / Resource Manager can only invite standard internal Members
        list = list.filter((r) => r.id === 'member');
      }
    }

    return HttpResponse.json({ roles: list, planTier: store.org.planTier });
  }),

  http.post(api('/org/roles'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['roles.custom.manage']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R08_PLAN_DOWNGRADE }, { status: 403 });
    }
    const body = await request.json();
    if (store.org.planTier === 'professional' && body.type === 'org') {
      return HttpResponse.json(
        { message: 'Custom organisation roles require Enterprise plan (project roles allowed on Professional).' },
        { status: 400 }
      );
    }

    // §5.8 rule 3: restricted keys never allowed in custom roles
    const sanitizedPermissions = { ...(body.permissions || {}) };
    delete sanitizedPermissions['org.delete'];
    delete sanitizedPermissions['org.owner.transfer'];
    delete sanitizedPermissions['billing.manage'];

    const newRole = {
      id: `role-custom-${Date.now()}`,
      name: body.name,
      type: body.type || 'project',
      description: body.description || '',
      isSystem: false,
      permissions: sanitizedPermissions,
    };
    store.roles.push(newRole);
    appendAudit(store, auth.user, 'role.custom.created', newRole.name, null, 'Created custom role', 'none', JSON.stringify(sanitizedPermissions));
    saveStore(store);
    return HttpResponse.json({ role: newRole }, { status: 201 });
  }),

  http.patch(api('/org/roles/:id'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const role = store.roles.find((r) => r.id === params.id);
    if (!role) return HttpResponse.json({ message: 'Role not found' }, { status: 404 });
    if (role.isSystem) {
      return HttpResponse.json({ message: 'System roles cannot be edited; duplicate to customise.' }, { status: 400 });
    }
    const body = await request.json();
    const before = JSON.stringify(role.permissions);
    const nextPerms = { ...(body.permissions || role.permissions) };
    delete nextPerms['org.delete'];
    delete nextPerms['org.owner.transfer'];
    delete nextPerms['billing.manage'];

    role.name = body.name || role.name;
    role.description = body.description ?? role.description;
    role.permissions = nextPerms;

    appendAudit(store, auth.user, 'role.custom.updated', role.name, null, 'Edited custom role permissions', before, JSON.stringify(nextPerms));
    saveStore(store);
    return HttpResponse.json({ role });
  }),

  http.delete(api('/org/roles/:id'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const role = store.roles.find((r) => r.id === params.id);
    if (!role) return HttpResponse.json({ message: 'Role not found' }, { status: 404 });
    if (role.isSystem) return HttpResponse.json({ message: 'System roles cannot be deleted.' }, { status: 400 });

    const body = await request.json().catch(() => ({}));
    const affectedOrgUsers = store.users.filter((u) => u.orgRole === role.id);
    const affectedProjMembers = store.projectMembers.filter((m) => m.projectRole === role.id);

    if ((affectedOrgUsers.length > 0 || affectedProjMembers.length > 0) && !body.replacementRoleId) {
      return HttpResponse.json({ message: 'Select a replacement role for existing users before deleting.' }, { status: 400 });
    }

    for (const u of affectedOrgUsers) u.orgRole = body.replacementRoleId;
    for (const m of affectedProjMembers) m.projectRole = body.replacementRoleId;
    store.roles = store.roles.filter((r) => r.id !== role.id);
    appendAudit(store, auth.user, 'role.custom.deleted', role.name, null, `Deleted role and reassigned to ${body.replacementRoleId}`);
    saveStore(store);
    return HttpResponse.json({ ok: true });
  }),

  // Org Settings & Billing
  http.get(api('/org/settings'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    return HttpResponse.json({ org: store.org });
  }),

  http.patch(api('/org/settings'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const patch = await request.json();
    const before = JSON.stringify(store.org);
    store.org = { ...store.org, ...patch };
    appendAudit(store, auth.user, 'org.settings.updated', store.org.name, null, 'Updated org configuration', before, JSON.stringify(store.org));
    saveStore(store);
    return HttpResponse.json({ org: store.org });
  }),

  // Projects & Project-scoped operations
  http.get(api('/projects'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();

    const visibleProjects = store.projects
      .filter((p) => userCanAccessProject(auth.user, p.id, store))
      .filter((p) => !search || `${p.name} ${p.code} ${p.portfolio}`.toLowerCase().includes(search))
      .map((p) => {
        const resolved = resolveEffectivePermissions(auth.user, p.id, store);
        return serializeProjectForViewer(p, resolved.permissions, auth.user, store.projectMembers);
      });

    return HttpResponse.json({ projects: visibleProjects });
  }),

  http.post(api('/projects'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['project.create']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }
    const body = await request.json();
    const newProj = {
      id: `proj-${Date.now()}`,
      code: (body.code || body.name?.slice(0, 3) || 'PRJ').toUpperCase(),
      name: body.name,
      portfolio: body.portfolio || 'General Delivery',
      methodology: body.methodology || 'Scrum',
      rag: 'green',
      startDate: new Date().toISOString().slice(0, 10),
      targetDate: body.targetDate || '2027-03-31',
      slipDays: 0,
      slipReason: 'Newly created initiative.',
      budgetTotal: Number(body.budgetTotal) || 1200000,
      budgetSpent: 0,
      budgetForecast: Number(body.budgetTotal) || 1200000,
      clientForecastVisible: false,
      portalBranding: null,
      aiAutonomy: 'suggest_with_approval',
      status: 'active',
    };
    store.projects.push(newProj);
    // Creator automatically becomes PM (§5.4)
    store.projectMembers.push({
      projectId: newProj.id,
      userId: auth.user.id,
      projectRole: 'pm',
      addedAt: new Date().toISOString().slice(0, 10),
      clientFacing: true,
    });
    saveStore(store);
    return HttpResponse.json({ project: newProj }, { status: 201 });
  }),

  http.get(api('/projects/:id'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const project = store.projects.find((p) => p.id === params.id);
    if (!project || !userCanAccessProject(auth.user, params.id, store)) {
      const wasRemoved = store.removedProjectAlerts.some(
        (a) => a.userId === auth.user.id && a.projectId === params.id
      );
      return HttpResponse.json(
        { message: EDGE_CASE_MESSAGES.R07_NOT_FOUND, removedFromProject: wasRemoved },
        { status: 404 }
      );
    }

    const resolved = resolveEffectivePermissions(auth.user, params.id, store);
    return HttpResponse.json({
      project: serializeProjectForViewer(project, resolved.permissions, auth.user, store.projectMembers),
      myProjectRole: resolved.projectRole,
    });
  }),

  http.patch(api('/projects/:id/settings'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const project = store.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });

    const patch = await request.json();
    Object.assign(project, patch);
    saveStore(store);
    return HttpResponse.json({ project });
  }),

  // P2-04 Project -> Members tab
  http.get(api('/projects/:id/members'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, params.id, store);
    if (!resolved.permissions['project.members.manage'] && !resolved.permissions['project.overview.view']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }
    if (auth.user.orgRole === 'guest') {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const members = store.projectMembers
      .filter((m) => m.projectId === params.id)
      .map((m) => {
        const u = store.users.find((usr) => usr.id === m.userId);
        return {
          ...m,
          name: u?.name || 'Unknown',
          email: u?.email || '',
          status: u?.status || 'active',
          orgRole: u?.orgRole || 'member',
        };
      });

    const availableOrgUsers = store.users
      .filter((u) => u.status === 'active' && !['client', 'guest', 'auditor'].includes(u.orgRole))
      .filter((u) => !members.some((m) => m.userId === u.id))
      .map((u) => ({ id: u.id, name: u.name, email: u.email, orgRole: u.orgRole }));

    return HttpResponse.json({ members, availableOrgUsers });
  }),

  http.patch(api('/projects/:id/members/:userId'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, params.id, store);
    if (!resolved.permissions['project.members.manage']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const membership = store.projectMembers.find(
      (m) => m.projectId === params.id && m.userId === params.userId
    );
    if (!membership) return HttpResponse.json({ message: 'Member not found' }, { status: 404 });

    const body = await request.json();

    // R05 zero-PM check
    if (membership.projectRole === 'pm' && body.projectRole && body.projectRole !== 'pm') {
      const pmCount = store.projectMembers.filter(
        (m) => m.projectId === params.id && m.projectRole === 'pm'
      ).length;
      if (pmCount <= 1) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R05_CANNOT_REMOVE_LAST_PM }, { status: 400 });
      }
    }

    // Lead limited to contributor & qa
    if (resolved.projectRole === 'lead' && body.projectRole && !['contributor', 'qa'].includes(body.projectRole)) {
      return HttpResponse.json({ message: 'Team Leads can only assign Contributor or QA roles.' }, { status: 403 });
    }

    if (body.projectRole !== undefined) membership.projectRole = body.projectRole;
    if (body.expiresAt !== undefined) membership.expiresAt = body.expiresAt;
    if (body.clientFacing !== undefined) membership.clientFacing = body.clientFacing;

    saveStore(store);
    return HttpResponse.json({ member: membership });
  }),

  http.post(api('/projects/:id/invites'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const body = await request.json();

    if (body.userId) {
      const exists = store.projectMembers.find(
        (m) => m.projectId === params.id && m.userId === body.userId
      );
      if (!exists) {
        store.projectMembers.push({
          projectId: params.id,
          userId: body.userId,
          projectRole: body.projectRole || 'contributor',
          addedAt: new Date().toISOString().slice(0, 10),
          clientFacing: false,
        });
      }
    } else if (body.email) {
      const role = body.projectRole || 'guest';
      const newUser = {
        id: `u-ext-${Date.now()}`,
        name: body.name || body.email.split('@')[0],
        email: body.email,
        orgRole: role,
        status: 'active',
        lastActiveAt: null,
        expiresAt: body.expiresAt || (role === 'guest' ? new Date(Date.now() + 90 * 86400_000).toISOString() : null),
        skills: [],
        clientFacing: role === 'client',
      };
      store.users.push(newUser);
      store.projectMembers.push({
        projectId: params.id,
        userId: newUser.id,
        projectRole: role,
        addedAt: new Date().toISOString().slice(0, 10),
        expiresAt: newUser.expiresAt,
        clientFacing: role === 'client',
      });
      appendAudit(store, auth.user, 'member.external.invited', body.email, params.id, `Invited as ${role}`);
    }

    saveStore(store);
    return HttpResponse.json({ ok: true }, { status: 201 });
  }),

  http.delete(api('/projects/:id/members/:userId'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const target = store.projectMembers.find(
      (m) => m.projectId === params.id && m.userId === params.userId
    );
    if (!target) return HttpResponse.json({ message: 'Member not found' }, { status: 404 });

    if (target.projectRole === 'pm') {
      const pmCount = store.projectMembers.filter(
        (m) => m.projectId === params.id && m.projectRole === 'pm'
      ).length;
      if (pmCount <= 1) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R05_CANNOT_REMOVE_LAST_PM }, { status: 400 });
      }
    }

    store.projectMembers = store.projectMembers.filter(
      (m) => !(m.projectId === params.id && m.userId === params.userId)
    );
    // R04: unassign open tasks in project (needs owner list), keep time logs
    for (const story of store.stories) {
      if (story.projectId === params.id) {
        story.assigneeIds = story.assigneeIds.filter((uid) => uid !== params.userId);
      }
    }
    store.removedProjectAlerts.push({ userId: params.userId, projectId: params.id });
    saveStore(store);
    return HttpResponse.json({ ok: true });
  }),

  // Project Work (Stories, Bugs, Tests, Timesheets, AI Actions, Deliverables, Client Requests)
  http.get(api('/projects/:id/work'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;

    const project = store.projects.find((p) => p.id === params.id);
    if (!project || !userCanAccessProject(auth.user, params.id, store)) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }

    const resolved = resolveEffectivePermissions(auth.user, params.id, store);
    const stories = store.stories
      .filter((s) => s.projectId === params.id)
      .map((s) => serializeStoryForViewer(s, resolved.permissions, auth.user, store.projectMembers))
      .filter(Boolean);

    const isClient = auth.user.orgRole === 'client';
    const isGuest = auth.user.orgRole === 'guest';

    const timesheets = store.timesheets
      .filter((t) => t.projectId === params.id)
      .map((t) => serializeTimeLogForViewer(t, resolved.permissions, auth.user, store.users))
      .filter(Boolean);

    return HttpResponse.json({
      project: serializeProjectForViewer(project, resolved.permissions, auth.user, store.projectMembers),
      stories,
      deliverables: store.deliverables.filter((d) => d.projectId === params.id && (!isClient || d.clientVisible)),
      clientRequests: isGuest ? [] : store.clientRequests.filter((r) => r.projectId === params.id),
      bugs: isClient || isGuest ? [] : store.bugs.filter((b) => b.projectId === params.id),
      testRuns: isClient || isGuest ? [] : store.testRuns.filter((t) => t.projectId === params.id),
      aiActions: isClient || isGuest ? [] : store.aiActions.filter((a) => a.projectId === params.id),
      timesheets,
      teamHealth: isClient || isGuest ? null : serializeTeamHealth(params.id, store.teamHealth),
      usersMap: Object.fromEntries(
        store.users.map((u) => {
          const m = store.projectMembers.find((pm) => pm.projectId === params.id && pm.userId === u.id);
          return [
            u.id,
            isClient && !m?.clientFacing ? 'Team Member' : u.name,
          ];
        })
      ),
    });
  }),

  http.post(api('/projects/:id/stories'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const body = await request.json();
    const project = store.projects.find((p) => p.id === params.id);
    const nextNum = 100 + store.stories.length + 1;
    const story = {
      id: `st-${Date.now()}`,
      projectId: params.id,
      code: `${project?.code || 'PRJ'}-${nextNum}`,
      epic: body.epic || 'Core Scope',
      title: body.title,
      description: body.description || '',
      acceptanceCriteria: body.acceptanceCriteria || '',
      status: body.status || 'todo',
      priority: body.priority || 'Medium',
      points: Number(body.points) || 3,
      sprint: body.sprint || 'Sprint 14',
      createdBy: auth.user.id,
      assigneeIds: body.assigneeIds || [auth.user.id],
      clientVisible: Boolean(body.clientVisible),
      sharedWithGuestIds: [],
      isPrivate: Boolean(body.isPrivate),
      ownerInactive: false,
      hoursTotal: 0,
      hoursBreakdown: [],
      internalComments: [],
      clientComments: [],
    };
    store.stories.unshift(story);
    saveStore(store);
    return HttpResponse.json({ story }, { status: 201 });
  }),

  http.patch(api('/projects/:id/stories/:storyId'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const story = store.stories.find((s) => s.id === params.storyId && s.projectId === params.id);
    if (!story) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const patch = await request.json();
    Object.assign(story, patch);
    saveStore(store);
    return HttpResponse.json({ story });
  }),

  http.delete(api('/projects/:id/stories/:storyId'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    store.stories = store.stories.filter((s) => !(s.id === params.storyId && s.projectId === params.id));
    saveStore(store);
    return HttpResponse.json({ ok: true });
  }),

  http.post(api('/projects/:id/stories/:storyId/comments'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const story = store.stories.find((s) => s.id === params.storyId && s.projectId === params.id);
    if (!story) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const { body, thread = 'internal' } = await request.json();
    const comment = {
      id: `c-${Date.now()}`,
      authorId: auth.user.id,
      authorName: auth.user.name,
      body,
      createdAt: new Date().toISOString(),
    };
    if (thread === 'client' || auth.user.orgRole === 'client') {
      story.clientComments.push(comment);
    } else {
      story.internalComments.push(comment);
    }
    saveStore(store);
    return HttpResponse.json({ comment }, { status: 201 });
  }),

  // Client Request Form & Approval (§5.7)
  http.post(api('/portal/:projectId/requests'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const body = await request.json();
    const reqObj = {
      id: `creq-${Date.now()}`,
      projectId: params.projectId,
      title: body.title,
      description: body.description || '',
      priority: body.priority || 'Medium',
      requestedBy: auth.user.id,
      requestedByName: auth.user.name,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.clientRequests.unshift(reqObj);
    saveStore(store);
    return HttpResponse.json({ request: reqObj }, { status: 201 });
  }),

  http.post(api('/projects/:id/client-requests/:reqId/accept'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const reqObj = store.clientRequests.find((r) => r.id === params.reqId && r.projectId === params.id);
    if (!reqObj) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    reqObj.status = 'accepted';
    const story = {
      id: `st-${Date.now()}`,
      projectId: params.id,
      code: `CBM-${100 + store.stories.length + 1}`,
      epic: 'Client Requests',
      title: reqObj.title,
      description: reqObj.description,
      acceptanceCriteria: 'Converted from accepted client portal request.',
      status: 'todo',
      priority: reqObj.priority,
      points: 3,
      sprint: 'Backlog',
      createdBy: auth.user.id,
      assigneeIds: [],
      clientVisible: true,
      sharedWithGuestIds: [],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 0,
      hoursBreakdown: [],
      internalComments: [],
      clientComments: [],
    };
    store.stories.unshift(story);
    saveStore(store);
    return HttpResponse.json({ request: reqObj, story });
  }),

  http.post(api('/portal/:projectId/deliverables/:deliverableId/decision'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const del = store.deliverables.find(
      (d) => d.id === params.deliverableId && d.projectId === params.projectId
    );
    if (!del) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const { decision } = await request.json();
    del.status = decision === 'approve' ? 'Approved' : 'Changes requested';
    appendAudit(store, auth.user, 'deliverable.decision', del.title, params.projectId, `Client marked deliverable: ${del.status}`);
    saveStore(store);
    return HttpResponse.json({ deliverable: del });
  }),

  // AI Actions (Paperclip governance)
  http.post(api('/projects/:id/ai-actions/:actionId/:decision'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const item = store.aiActions.find((a) => a.id === params.actionId && a.projectId === params.id);
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    if (params.decision === 'approve') item.status = 'approved';
    else if (params.decision === 'reject') item.status = 'rejected';
    else if (params.decision === 'undo') item.status = 'undone';
    saveStore(store);
    return HttpResponse.json({ action: item });
  }),

  http.patch(api('/projects/:id/ai-autonomy'), async ({ params, request }) => {
    const store = loadStore();
    const project = store.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const { aiAutonomy } = await request.json();
    project.aiAutonomy = aiAutonomy;
    saveStore(store);
    return HttpResponse.json({ project });
  }),

  // P2-06 / P2-07 Access Requests
  http.post(api('/projects/:id/access-requests'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const project = store.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    const body = await request.json().catch(() => ({}));
    const existing = store.accessRequests.find(
      (r) => r.projectId === params.id && r.requesterId === auth.user.id && r.status === 'pending'
    );
    if (existing) return HttpResponse.json({ request: existing });

    const reqObj = {
      id: `ar-${Date.now()}`,
      projectId: params.id,
      projectName: project.name,
      requesterId: auth.user.id,
      requesterName: auth.user.name,
      requesterEmail: auth.user.email,
      reason: body.reason || 'Requesting project visibility via PLAN IQ',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.accessRequests.unshift(reqObj);
    saveStore(store);
    return HttpResponse.json({ request: reqObj }, { status: 201 });
  }),

  http.get(api('/access-requests'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const url = new URL(request.url);
    const projectId = url.searchParams.get('projectId');
    const status = url.searchParams.get('status');

    const rows = store.accessRequests.filter((r) => {
      if (projectId && r.projectId !== projectId) return false;
      if (status && r.status !== status) return false;
      if (!['owner', 'admin', 'pmo'].includes(auth.user.orgRole)) {
        // PM sees only projects where they are PM
        const isPm = store.projectMembers.some(
          (m) => m.projectId === r.projectId && m.userId === auth.user.id && m.projectRole === 'pm'
        );
        return isPm;
      }
      return true;
    });
    return HttpResponse.json({ requests: rows });
  }),

  http.post(api('/access-requests/:id/approve'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const item = store.accessRequests.find((r) => r.id === params.id);
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const { role = 'contributor' } = await request.json();
    item.status = 'approved';
    item.grantedRole = role;
    const already = store.projectMembers.find(
      (m) => m.projectId === item.projectId && m.userId === item.requesterId
    );
    if (!already) {
      store.projectMembers.push({
        projectId: item.projectId,
        userId: item.requesterId,
        projectRole: role,
        addedAt: new Date().toISOString().slice(0, 10),
        clientFacing: false,
      });
    } else {
      already.projectRole = role;
    }
    appendAudit(store, auth.user, 'access_request.approved', item.requesterEmail, item.projectId, `Granted ${role}`);
    saveStore(store);
    return HttpResponse.json({ request: item });
  }),

  http.post(api('/access-requests/:id/reject'), async ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const item = store.accessRequests.find((r) => r.id === params.id);
    if (!item) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const { reason = '' } = await request.json().catch(() => ({}));
    item.status = 'rejected';
    item.rejectionReason = reason;
    saveStore(store);
    return HttpResponse.json({ request: item });
  }),

  // Auditor page-view logging & log search
  http.post(api('/audit/page-view'), async ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const body = await request.json();
    if (auth.user.orgRole === 'auditor') {
      appendAudit(store, auth.user, 'auditor.page.viewed', body.path || '/', null, `Auditor opened ${body.path}`);
      saveStore(store);
    }
    return HttpResponse.json({ ok: true });
  }),

  http.get(api('/audit/logs'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    if (!resolved.permissions['audit.view']) {
      return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
    }
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const auditorProjects = store.projectMembers
      .filter((m) => m.userId === auth.user.id)
      .map((m) => m.projectId);

    const logs = store.auditLogs.filter((entry) => {
      if (auth.user.orgRole === 'auditor' && entry.projectId && !auditorProjects.includes(entry.projectId)) {
        return false;
      }
      if (search) {
        return `${entry.action} ${entry.actorName} ${entry.target} ${entry.details}`
          .toLowerCase()
          .includes(search);
      }
      return true;
    });
    return HttpResponse.json({ logs });
  }),

  // Org Modules (Resources, Finance, Reports, Portfolio, Timesheets, AI Agents)
  http.get(api('/modules/:moduleName'), ({ params, request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const resolved = resolveEffectivePermissions(auth.user, null, store);
    const { moduleName } = params;

    if (moduleName === 'resources') {
      if (!resolved.permissions['resources.view']) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
      }
      const people = store.users
        .filter((u) => u.status === 'active' && !['client', 'guest', 'auditor'].includes(u.orgRole))
        .map((u) => serializeUserForViewer(u, resolved.permissions, auth.user));
      return HttpResponse.json({ people });
    }

    if (moduleName === 'finance') {
      if (!resolved.permissions['rates.view']) {
        return HttpResponse.json({ message: EDGE_CASE_MESSAGES.R07_NOT_FOUND }, { status: 404 });
      }
      const people = store.users
        .filter((u) => u.status === 'active' && !['client', 'guest', 'auditor'].includes(u.orgRole))
        .map((u) => serializeUserForViewer(u, resolved.permissions, auth.user));
      const projects = store.projects.map((p) =>
        serializeProjectForViewer(p, resolved.permissions, auth.user, store.projectMembers)
      );
      return HttpResponse.json({ people, projects, timesheets: store.timesheets });
    }

    if (moduleName === 'timesheet') {
      const logs = store.timesheets
        .map((t) => serializeTimeLogForViewer(t, resolved.permissions, auth.user, store.users))
        .filter(Boolean);
      return HttpResponse.json({ timesheets: logs, projects: store.projects.filter((p) => userCanAccessProject(auth.user, p.id, store)) });
    }

    if (moduleName === 'ai-agents') {
      return HttpResponse.json({
        orgAi: { aiOrgEnabled: store.org.aiOrgEnabled, aiMaxAutonomy: store.org.aiMaxAutonomy },
        actions: store.aiActions,
      });
    }

    return HttpResponse.json({ projects: store.projects, org: store.org });
  }),

  // Notifications (R14) & Global Server Search (R13)
  http.get(api('/notifications'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const notifications = store.notifications
      .map((n) => serializeNotificationForViewer(n, auth.user))
      .filter(Boolean);
    return HttpResponse.json({ notifications });
  }),

  http.get(api('/search'), ({ request }) => {
    const store = loadStore();
    const auth = getRequestUser(request, store);
    if (auth.error) return auth.error;
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    if (!q) return HttpResponse.json({ results: [] });

    const visibleProjects = store.projects.filter((p) => userCanAccessProject(auth.user, p.id, store));
    const projectIds = new Set(visibleProjects.map((p) => p.id));

    const results = [];
    for (const p of visibleProjects) {
      if (`${p.name} ${p.code}`.toLowerCase().includes(q)) {
        results.push({ type: 'project', id: p.id, title: p.name, subtitle: p.portfolio, route: `/projects/${p.id}/overview` });
      }
    }

    for (const st of store.stories) {
      if (!projectIds.has(st.projectId)) continue;
      const resolved = resolveEffectivePermissions(auth.user, st.projectId, store);
      const safe = serializeStoryForViewer(st, resolved.permissions, auth.user, store.projectMembers);
      if (!safe) continue;
      if (`${safe.code} ${safe.title}`.toLowerCase().includes(q)) {
        results.push({ type: 'story', id: safe.id, title: `${safe.code} · ${safe.title}`, subtitle: safe.status, route: `/projects/${st.projectId}/board` });
      }
    }

    return HttpResponse.json({ results: results.slice(0, 12) });
  }),

  // Interactive Edge-Case Simulation Endpoint for Evaluators (R02, R03, R08, Guest Expiry, Reset)
  http.post(api('/demo/simulate'), async ({ request }) => {
    const store = loadStore();
    const body = await request.json();
    const { action } = body;

    if (action === 'reset') {
      const fresh = resetMockStore();
      return HttpResponse.json({ ok: true, org: fresh.org });
    }

    if (action === 'set_plan') {
      store.org.planTier = body.planTier;
      saveStore(store);
      return HttpResponse.json({ ok: true, org: store.org });
    }

    if (action === 'toggle_guest_expiry') {
      const guest = store.users.find((u) => u.id === 'u-guest');
      if (guest) {
        const currentlyExpired = guest.expiresAt && new Date(guest.expiresAt).getTime() < Date.now();
        guest.expiresAt = currentlyExpired
          ? new Date(Date.now() + 83 * 86400_000).toISOString()
          : new Date(Date.now() - 2 * 86400_000).toISOString();
      }
      saveStore(store);
      return HttpResponse.json({ ok: true, expiresAt: guest?.expiresAt });
    }

    if (action === 'promote_self_to_admin' && body.userId) {
      const u = store.users.find((x) => x.id === body.userId);
      if (u && u.orgRole !== 'owner') {
        u.orgRole = u.orgRole === 'member' ? 'pmo' : 'member';
      }
      saveStore(store);
      return HttpResponse.json({ ok: true, orgRole: u?.orgRole });
    }

    if (action === 'deactivate_self' && body.userId) {
      const u = store.users.find((x) => x.id === body.userId);
      if (u && u.orgRole !== 'owner') {
        u.status = 'deactivated';
      }
      saveStore(store);
      return HttpResponse.json({ ok: true });
    }

    return HttpResponse.json({ ok: true });
  }),
];
