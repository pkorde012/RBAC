/**
 * Seeded permission matrices & demo dataset implementing PLAN IQ RBAC spec §5.1–§5.12.
 * Runs exclusively inside the MSW mock layer (or Vitest harness) so UI code never computes grants.
 */

export const ORG_ROLE_GRANTS = {
  owner: {
    'org.settings.edit': 'all',
    'org.delete': 'all',
    'org.owner.transfer': 'all',
    'billing.manage': 'all',
    'members.invite': 'all',
    'members.deactivate': 'all',
    'roles.assign.org': 'all',
    'roles.custom.manage': 'all',
    'security.manage': 'all',
    'audit.view': 'all',
    'integrations.org.manage': 'all',
    'ai.org.policy': 'all',
    'portfolio.view': 'all',
    'portfolio.manage': 'all',
    'project.create': 'all',
    'project.delete': 'all',
    'project.archive': 'all',
    'people.directory.view': 'all',
    'people.skills.edit': 'all',
    'resources.view': 'all',
    'resources.allocate': 'all',
    'rates.view': 'all',
    'rates.edit': 'all',
    'budget.edit': 'all',
    'timesheets.view.all': 'all',
    'timesheets.lock': 'all',
    'invoices.manage': 'all',
    'reports.portfolio': 'all',
    'reports.schedule': 'all',
    'data.export.org': 'all',
    'teamhealth.view.org': 'all',
  },
  admin: {
    'org.settings.edit': 'all',
    'billing.manage': 'read',
    'members.invite': 'all',
    'members.deactivate': 'all',
    'roles.assign.org': 'all',
    'roles.custom.manage': 'all',
    'security.manage': 'all',
    'audit.view': 'all',
    'integrations.org.manage': 'all',
    'ai.org.policy': 'all',
    'portfolio.view': 'all',
    'portfolio.manage': 'all',
    'project.create': 'all',
    'project.delete': 'all',
    'project.archive': 'all',
    'people.directory.view': 'all',
    'people.skills.edit': 'all',
    'resources.view': 'all',
    'rates.view': 'read',
    'reports.portfolio': 'all',
    'reports.schedule': 'all',
    'data.export.org': 'all',
  },
  pmo: {
    'members.invite': 'all',
    'portfolio.view': 'all',
    'portfolio.manage': 'all',
    'project.create': 'all',
    'project.archive': 'all',
    'people.directory.view': 'all',
    'resources.view': 'all',
    'resources.allocate': 'all',
    'budget.edit': 'all',
    'timesheets.view.all': 'all',
    'reports.portfolio': 'all',
    'reports.schedule': 'all',
    'teamhealth.view.org': 'agg',
  },
  exec: {
    'portfolio.view': 'all',
    'people.directory.view': 'all',
    'resources.view': 'agg',
    'timesheets.view.all': 'agg',
    'reports.portfolio': 'all',
    'reports.schedule': 'own',
    'teamhealth.view.org': 'agg',
  },
  finance: {
    'billing.manage': 'read',
    'portfolio.view': 'all',
    'people.directory.view': 'all',
    'rates.view': 'all',
    'rates.edit': 'all',
    'budget.edit': 'all',
    'timesheets.view.all': 'all',
    'timesheets.lock': 'all',
    'invoices.manage': 'all',
    'reports.portfolio': 'all',
    'reports.schedule': 'all',
  },
  resource: {
    'members.invite': 'all',
    'portfolio.view': 'all',
    'people.directory.view': 'all',
    'people.skills.edit': 'all',
    'resources.view': 'all',
    'resources.allocate': 'all',
    'timesheets.view.all': 'all',
    'reports.portfolio': 'all',
    'reports.schedule': 'all',
    'teamhealth.view.org': 'agg',
  },
  member: {
    'portfolio.view': 'own',
    'project.create': 'all',
    'people.directory.view': 'read',
    'people.skills.edit': 'own',
    'timesheets.view.all': 'own',
    'time.log': 'all',
  },
  client: {},
  guest: {},
  auditor: {
    'org.settings.edit': 'read',
    'security.manage': 'read',
    'audit.view': 'all',
    'ai.org.policy': 'read',
    'portfolio.view': 'read',
    'timesheets.view.all': 'read',
    'reports.portfolio': 'read',
  },
};

export const PROJECT_ROLE_GRANTS = {
  pm: {
    'project.settings.edit': 'project',
    'project.members.manage': 'project',
    'project.invite.external': 'project',
    'project.overview.view': 'project',
    'epic.manage': 'project',
    'story.create': 'project',
    'story.edit': 'project',
    'story.delete': 'project',
    'story.view': 'project',
    'story.assign': 'project',
    'story.status.change': 'project',
    'backlog.prioritise': 'project',
    'acceptance.edit': 'project',
    'sprint.manage': 'project',
    'release.manage': 'project',
    'deliverable.approve': 'project',
    'comment.create': 'project',
    'comment.internal.view': 'project',
    'file.upload': 'project',
    'file.delete': 'project',
    'test.manage': 'project',
    'bug.manage': 'project',
    'time.log': 'project',
    'time.view.project': 'project',
    'time.approve': 'project',
    'budget.view.project': 'project',
    'resources.request': 'project',
    'client.portal.configure': 'project',
    'status.report.publish': 'project',
    'risk.manage': 'project',
    'integrations.project.manage': 'project',
    'data.export.project': 'project',
    'ai.copilot.use': 'project',
    'ai.autonomy.set': 'project',
    'ai.action.approve': 'project',
    'ai.action.undo': 'project',
    'ai.log.view': 'project',
    'prediction.view': 'project',
    'teamhealth.view.project': 'agg',
  },
  lead: {
    'project.members.manage': 'project',
    'project.invite.external': 'project',
    'project.overview.view': 'project',
    'epic.manage': 'project',
    'story.create': 'project',
    'story.edit': 'project',
    'story.delete': 'project',
    'story.view': 'project',
    'story.assign': 'project',
    'story.status.change': 'project',
    'backlog.prioritise': 'project',
    'sprint.manage': 'project',
    'comment.create': 'project',
    'comment.internal.view': 'project',
    'file.upload': 'project',
    'file.delete': 'own',
    'test.manage': 'project',
    'bug.manage': 'project',
    'time.log': 'project',
    'time.view.project': 'project',
    'time.approve': 'appr',
    'resources.request': 'project',
    'status.report.publish': 'project',
    'risk.manage': 'project',
    'integrations.project.manage': 'project',
    'data.export.project': 'project',
    'ai.copilot.use': 'project',
    'ai.action.approve': 'project',
    'ai.action.undo': 'project',
    'ai.log.view': 'project',
    'prediction.view': 'project',
    'teamhealth.view.project': 'agg',
  },
  po: {
    'project.overview.view': 'project',
    'epic.manage': 'project',
    'story.create': 'project',
    'story.edit': 'project',
    'story.delete': 'project',
    'story.view': 'project',
    'story.assign': 'project',
    'story.status.change': 'project',
    'backlog.prioritise': 'project',
    'acceptance.edit': 'project',
    'sprint.manage': 'read',
    'release.manage': 'project',
    'deliverable.approve': 'project',
    'comment.create': 'project',
    'comment.internal.view': 'project',
    'file.upload': 'project',
    'file.delete': 'own',
    'test.manage': 'read',
    'bug.manage': 'project',
    'time.log': 'project',
    'budget.view.project': 'read',
    'status.report.publish': 'project',
    'risk.manage': 'project',
    'data.export.project': 'project',
    'ai.copilot.use': 'project',
    'ai.action.approve': 'project',
    'ai.action.undo': 'project',
    'ai.log.view': 'project',
    'prediction.view': 'project',
  },
  contributor: {
    'project.overview.view': 'project',
    'story.create': 'project',
    'story.edit': 'own',
    'story.delete': 'own',
    'story.view': 'project',
    'story.assign': 'own',
    'story.status.change': 'own',
    'comment.create': 'project',
    'comment.internal.view': 'project',
    'file.upload': 'project',
    'file.delete': 'own',
    'test.manage': 'read',
    'bug.manage': 'own',
    'time.log': 'project',
    'time.view.project': 'own',
    'risk.manage': 'own',
    'ai.copilot.use': 'project',
    'ai.action.approve': 'own',
    'ai.action.undo': 'own',
    'ai.log.view': 'own',
    'prediction.view': 'project',
    'teamhealth.view.project': 'own',
  },
  qa: {
    'project.overview.view': 'project',
    'story.create': 'project',
    'story.edit': 'own',
    'story.delete': 'own',
    'story.view': 'project',
    'story.assign': 'own',
    'story.status.change': 'own',
    'acceptance.edit': 'read',
    'comment.create': 'project',
    'comment.internal.view': 'project',
    'file.upload': 'project',
    'file.delete': 'own',
    'test.manage': 'project',
    'bug.manage': 'project',
    'time.log': 'project',
    'time.view.project': 'own',
    'risk.manage': 'own',
    'ai.copilot.use': 'project',
    'ai.action.approve': 'own',
    'ai.action.undo': 'own',
    'ai.log.view': 'own',
    'prediction.view': 'project',
    'teamhealth.view.project': 'own',
  },
  viewer: {
    'project.overview.view': 'project',
    'story.view': 'read',
    'comment.internal.view': 'project',
    'test.manage': 'read',
    'bug.manage': 'read',
    'risk.manage': 'read',
    'ai.copilot.use': 'read',
    'ai.log.view': 'read',
    'prediction.view': 'project',
  },
  client: {
    'project.overview.view': 'clientVisible',
    'story.create': 'clientVisible',
    'story.view': 'clientVisible',
    'deliverable.approve': 'clientVisible',
    'comment.create': 'clientVisible',
    'file.upload': 'clientVisible',
    'file.delete': 'own',
    'bug.manage': 'clientVisible',
    'status.report.publish': 'clientVisible',
    'data.export.project': 'clientVisible',
    'ai.copilot.use': 'clientVisible',
    'prediction.view': 'clientVisible',
  },
  guest: {
    'story.edit': 'own',
    'story.view': 'own',
    'story.status.change': 'own',
    'comment.create': 'own',
    'file.upload': 'own',
    'file.delete': 'own',
    'time.log': 'project',
    'time.view.project': 'own',
  },
};

const SCOPE_RANK = {
  none: 0,
  own: 1,
  clientVisible: 2,
  agg: 3,
  read: 4,
  appr: 5,
  project: 6,
  all: 7,
};

function mergeGrants(base = {}, extra = {}) {
  const merged = { ...base };
  for (const [key, scope] of Object.entries(extra)) {
    const prevRank = SCOPE_RANK[merged[key]] || 0;
    const nextRank = SCOPE_RANK[scope] || 0;
    if (nextRank > prevRank) {
      merged[key] = scope;
    }
  }
  return merged;
}

const STARTER_RESTRICTED_KEYS = new Set([
  'time.log',
  'time.view.project',
  'time.approve',
  'timesheets.view.all',
  'timesheets.lock',
  'roles.custom.manage',
  'ai.org.policy',
  'ai.autonomy.set',
]);

const PRO_RESTRICTED_KEYS = new Set(['ai.org.policy']);

/**
 * 5-step permission calculation mirroring info.md §5.1 & §5.10 + §5.3 nav visibility keys.
 */
export function resolveEffectivePermissions(user, projectId, store, previewRoleId = null) {
  let effectiveOrgRoleKey = user.orgRole;
  let effectiveProjectRoleKey = null;

  // Custom role override during "View as this role" preview (P2-03)
  let previewRoleObj = null;
  if (previewRoleId) {
    previewRoleObj = store.roles.find((r) => r.id === previewRoleId);
    if (previewRoleObj?.type === 'org') {
      effectiveOrgRoleKey = previewRoleObj.id;
    } else if (previewRoleObj?.type === 'project') {
      effectiveProjectRoleKey = previewRoleObj.id;
    }
  }

  const isExternal = ['client', 'guest', 'auditor'].includes(effectiveOrgRoleKey);

  // Step 1: Org Role grants (either system role or custom org role)
  let grants = {};
  if (ORG_ROLE_GRANTS[effectiveOrgRoleKey]) {
    grants = { ...ORG_ROLE_GRANTS[effectiveOrgRoleKey] };
  } else if (previewRoleObj?.type === 'org') {
    grants = { ...previewRoleObj.permissions };
  } else {
    const customOrgRole = store.roles.find((r) => r.id === effectiveOrgRoleKey && r.type === 'org');
    grants = customOrgRole ? { ...customOrgRole.permissions } : {};
  }

  if (!store.org.membersCanCreateProjects && effectiveOrgRoleKey === 'member') {
    delete grants['project.create'];
  }

  // Automatic org-role project rights (§5.4 note line 121)
  if (!isExternal && projectId) {
    if (effectiveOrgRoleKey === 'owner' || effectiveOrgRoleKey === 'admin') {
      grants = mergeGrants(grants, PROJECT_ROLE_GRANTS.pm);
      effectiveProjectRoleKey = effectiveProjectRoleKey || 'pm';
    } else if (effectiveOrgRoleKey === 'pmo') {
      grants = mergeGrants(grants, PROJECT_ROLE_GRANTS.viewer);
      grants['project.settings.edit'] = 'project';
      grants['project.members.manage'] = 'project';
      effectiveProjectRoleKey = effectiveProjectRoleKey || 'viewer';
    }

    // Step 2: Explicit project role for this project (Union rule)
    if (!previewRoleObj || previewRoleObj.type !== 'project') {
      const membership = store.projectMembers.find(
        (m) => m.projectId === projectId && m.userId === user.id
      );
      if (membership) {
        effectiveProjectRoleKey = membership.projectRole;
        const projGrants =
          PROJECT_ROLE_GRANTS[membership.projectRole] ||
          store.roles.find((r) => r.id === membership.projectRole)?.permissions ||
          {};
        grants = mergeGrants(grants, projGrants);
      }
    } else {
      grants = mergeGrants(grants, previewRoleObj.permissions || {});
    }
  } else if (isExternal && projectId) {
    // External users never combine internal org roles (§5.1)
    if (effectiveOrgRoleKey === 'client') {
      grants = { ...PROJECT_ROLE_GRANTS.client };
      effectiveProjectRoleKey = 'client';
    } else if (effectiveOrgRoleKey === 'guest') {
      grants = { ...PROJECT_ROLE_GRANTS.guest };
      if (!store.org.allowGuestTimeLog) {
        delete grants['time.log'];
      }
      effectiveProjectRoleKey = 'guest';
    } else if (effectiveOrgRoleKey === 'auditor') {
      effectiveProjectRoleKey = 'auditor';
    }
  } else if (!projectId && isExternal) {
    // Fallback outside projectId route
    if (effectiveOrgRoleKey === 'guest' && store.org.allowGuestTimeLog) {
      grants['time.log'] = 'project';
    }
  }

  // Step 4: Plan limits apply last (§5.1 + R08)
  const restrictedFeatures = [];
  if (store.org.planTier === 'starter') {
    for (const k of STARTER_RESTRICTED_KEYS) {
      if (grants[k]) {
        restrictedFeatures.push(k);
        // R08 downgrade: read access retained, mutations stripped
        if (k === 'timesheets.view.all' || k === 'time.view.project') {
          grants[k] = 'read';
        } else {
          delete grants[k];
        }
      }
    }
  } else if (store.org.planTier === 'professional') {
    for (const k of PRO_RESTRICTED_KEYS) {
      if (grants[k]) {
        restrictedFeatures.push(k);
        delete grants[k];
      }
    }
  }

  // Role-agnostic capability flags derived server-side (§5.5 / §5.7 / R06)
  if (effectiveOrgRoleKey === 'owner') {
    grants['roles.assign.owner'] = 'all';
  }
  if (effectiveProjectRoleKey && ['pm', 'lead', 'po'].includes(effectiveProjectRoleKey)) {
    grants['story.clientVisible.toggle'] = 'project';
  }
  if (effectiveProjectRoleKey && ['pm', 'lead', 'qa'].includes(effectiveProjectRoleKey)) {
    grants['story.status.qaFail'] = 'project';
  }

  // Step 5: Compute exact §5.3 navigation visibility flags without branching on role names in components
  if (effectiveOrgRoleKey === 'member') {
    grants['nav.org.myWork'] = 'all';
    grants['nav.org.timesheet'] = store.org.planTier === 'starter' ? 'read' : 'all';
  }
  if (['owner', 'admin', 'pmo', 'finance', 'member'].includes(effectiveOrgRoleKey)) {
    grants['nav.org.projects'] = 'all';
  }
  if (effectiveOrgRoleKey === 'owner' || effectiveOrgRoleKey === 'pmo' || effectiveOrgRoleKey === 'exec') {
    grants['nav.org.portfolio'] = 'all';
  }
  if (
    effectiveOrgRoleKey === 'owner' ||
    effectiveOrgRoleKey === 'admin' ||
    effectiveOrgRoleKey === 'resource'
  ) {
    grants['nav.org.people'] = 'all';
  }
  if (
    effectiveOrgRoleKey === 'owner' ||
    effectiveOrgRoleKey === 'pmo' ||
    effectiveOrgRoleKey === 'resource'
  ) {
    grants['nav.org.resources'] = 'all';
  }
  if (grants['rates.edit'] || grants['invoices.manage']) {
    grants['nav.org.finance'] = 'all';
  }
  if (grants['reports.portfolio'] && effectiveOrgRoleKey !== 'admin') {
    grants['nav.org.reports'] = 'all';
  }
  if (
    grants['ai.org.policy'] ||
    effectiveOrgRoleKey === 'pmo'
  ) {
    if (store.org.planTier !== 'starter') {
      grants['nav.org.aiAgents'] = 'all';
    }
  }
  if (grants['roles.assign.org']) {
    grants['nav.org.admin'] = 'all';
  }

  // Project-level nav flags (§5.3)
  if (effectiveProjectRoleKey) {
    if (['pm', 'lead', 'po'].includes(effectiveProjectRoleKey)) {
      grants['nav.project.backlog'] = 'project';
    }
    if (effectiveProjectRoleKey === 'po') {
      grants['nav.project.releases'] = 'project';
    }
    if (effectiveProjectRoleKey === 'contributor') {
      grants['nav.project.myTasks'] = 'project';
    }
    if (['pm', 'lead', 'viewer'].includes(effectiveProjectRoleKey)) {
      grants['nav.project.timeline'] = 'project';
    }
    if (effectiveProjectRoleKey === 'qa') {
      grants['nav.project.tests'] = 'project';
      grants['nav.project.bugs'] = 'project';
    }
    if (grants['story.view']) {
      grants['nav.project.files'] = 'project';
    }
    if (grants['time.log'] && ['pm', 'lead', 'contributor', 'qa'].includes(effectiveProjectRoleKey)) {
      grants['nav.project.time'] = 'project';
    }
    if (effectiveProjectRoleKey === 'pm' && grants['budget.view.project']) {
      grants['nav.project.budget'] = 'project';
    }
    if (['pm', 'lead', 'po', 'viewer'].includes(effectiveProjectRoleKey)) {
      grants['nav.project.reports'] = 'project';
    }
    if (['pm', 'lead'].includes(effectiveProjectRoleKey) && store.org.planTier !== 'starter') {
      grants['nav.project.aiAgents'] = 'project';
    }
  }

  return {
    permissions: grants,
    orgRole: effectiveOrgRoleKey,
    projectRole: effectiveProjectRoleKey,
    planTier: store.org.planTier,
    planRestrictedFeatures: restrictedFeatures,
  };
}

function isoOffsetDays(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function isoOffsetMinutes(mins) {
  return new Date(Date.now() + mins * 60 * 1000).toISOString();
}

export function createInitialStore() {
  const users = [
    {
      id: 'u-owner',
      name: 'Ananya Deshmukh',
      email: 'ananya@meridianfin.io',
      orgRole: 'owner',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-4),
      skills: ['Executive Governance', 'FinTech Compliance', 'Portfolio Strategy'],
      grade: 'L9',
      costCentre: 'CC-EXEC-01',
      costRate: 6800,
      billingRate: 11500,
      salary: '₹64,00,000 / yr',
      allocationPct: 60,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: true, whatsapp: false },
    },
    {
      id: 'u-admin',
      name: 'Vikram Nair',
      email: 'vikram@meridianfin.io',
      orgRole: 'admin',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-11),
      skills: ['SSO/SAML', 'Security Operations', 'RBAC Administration'],
      grade: 'L7',
      costCentre: 'CC-IT-02',
      costRate: 4200,
      billingRate: 7200,
      salary: '₹38,50,000 / yr',
      allocationPct: 80,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-pmo',
      name: 'Meera Kulkarni',
      email: 'meera@meridianfin.io',
      orgRole: 'pmo',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-25),
      skills: ['Delivery Governance', 'RAID Management', 'Agile Transformation'],
      grade: 'L7',
      costCentre: 'CC-PMO-01',
      costRate: 4400,
      billingRate: 7800,
      salary: '₹41,00,000 / yr',
      allocationPct: 90,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: true, whatsapp: false },
    },
    {
      id: 'u-exec',
      name: 'Rohan Malhotra',
      email: 'rohan@meridianfin.io',
      orgRole: 'exec',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-45),
      skills: ['Portfolio Oversight', 'Banking Partnerships'],
      grade: 'L8',
      costCentre: 'CC-EXEC-02',
      costRate: 5900,
      billingRate: 10200,
      salary: '₹55,00,000 / yr',
      allocationPct: 40,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: false, teams: true, whatsapp: false },
    },
    {
      id: 'u-finance',
      name: 'Siddharth Iyer',
      email: 'siddharth@meridianfin.io',
      orgRole: 'finance',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-18),
      skills: ['Project Accounting', 'Invoicing', 'Margin Analysis'],
      grade: 'L6',
      costCentre: 'CC-FIN-01',
      costRate: 3600,
      billingRate: 6200,
      salary: '₹31,20,000 / yr',
      allocationPct: 85,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-resource',
      name: 'Neha Joshi',
      email: 'neha@meridianfin.io',
      orgRole: 'resource',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-9),
      skills: ['Capacity Planning', 'Workforce Allocation', 'Bench Management'],
      grade: 'L6',
      costCentre: 'CC-OPS-03',
      costRate: 3300,
      billingRate: 5800,
      salary: '₹28,90,000 / yr',
      allocationPct: 75,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: true, whatsapp: false },
    },
    {
      id: 'u-member',
      name: 'Karthik Subramanian',
      email: 'karthik@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-3),
      skills: ['TypeScript', 'PostgreSQL', 'Event Sourcing'],
      grade: 'L4',
      costCentre: 'CC-ENG-04',
      costRate: 2450,
      billingRate: 4600,
      salary: '₹19,60,000 / yr',
      allocationPct: 115,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: false, teams: false, whatsapp: false },
    },
    // Project-role personas (Member at org level, distinct role inside Core Banking Migration)
    {
      id: 'u-pm',
      name: 'Aditi Sharma',
      email: 'aditi@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-6),
      skills: ['Delivery Management', 'Banking Core Cutover', 'Client Communication'],
      grade: 'L6',
      costCentre: 'CC-DEL-02',
      costRate: 3900,
      billingRate: 6900,
      salary: '₹34,40,000 / yr',
      allocationPct: 95,
      leaveReason: null,
      clientFacing: true,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-lead',
      name: 'Arjun Verma',
      email: 'arjun@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-14),
      skills: ['Distributed Systems', 'Sprint Facilitation', 'Kafka'],
      grade: 'L6',
      costCentre: 'CC-ENG-01',
      costRate: 3750,
      billingRate: 6500,
      salary: '₹32,80,000 / yr',
      allocationPct: 100,
      leaveReason: null,
      clientFacing: true,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-po',
      name: 'Priya Menon',
      email: 'priya@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-31),
      skills: ['Product Discovery', 'RBI Payment Compliance', 'Backlog Prioritisation'],
      grade: 'L5',
      costCentre: 'CC-PRD-01',
      costRate: 3400,
      billingRate: 6100,
      salary: '₹29,50,000 / yr',
      allocationPct: 90,
      leaveReason: null,
      clientFacing: true,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-contrib',
      name: 'Devansh Patel',
      email: 'devansh@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-2),
      skills: ['React 19', 'Node.js', 'Tailwind CSS'],
      grade: 'L4',
      costCentre: 'CC-ENG-02',
      costRate: 2300,
      billingRate: 4400,
      salary: '₹18,20,000 / yr',
      allocationPct: 85,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-qa',
      name: 'Tanya Kapoor',
      email: 'tanya@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-19),
      skills: ['Playwright E2E', 'API Contract Testing', 'Penetration QA'],
      grade: 'L4',
      costCentre: 'CC-QA-01',
      costRate: 2150,
      billingRate: 4100,
      salary: '₹17,10,000 / yr',
      allocationPct: 80,
      leaveReason: null,
      clientFacing: false,
      linkedBots: { slack: false, teams: false, whatsapp: false },
    },
    {
      id: 'u-viewer',
      name: 'Kavita Krishnan',
      email: 'kavita@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-90),
      skills: ['Risk Compliance', 'Internal Advisory'],
      grade: 'L5',
      costCentre: 'CC-COMP-01',
      costRate: 2900,
      billingRate: 5100,
      salary: '₹24,00,000 / yr',
      allocationPct: 35,
      leaveReason: 'Scheduled outpatient dental procedure on Thursday',
      clientFacing: false,
      linkedBots: { slack: false, teams: false, whatsapp: false },
    },
    // External Personas
    {
      id: 'u-client',
      name: 'Suresh Raghavan (Client)',
      email: 'suresh.raghavan@dakshinbank.in',
      orgRole: 'client',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-40),
      skills: [],
      allocationPct: null,
      expiresAt: null,
      clientFacing: true,
    },
    {
      id: 'u-guest',
      name: 'Farhan Siddiqui (Guest)',
      email: 'farhan@ciphersec-partners.in',
      orgRole: 'guest',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-55),
      skills: ['HSM Integration'],
      allocationPct: null,
      expiresAt: isoOffsetDays(83),
      clientFacing: false,
    },
    {
      id: 'u-auditor',
      name: 'Inspector R. K. Rao (Auditor)',
      email: 'rk.rao@cert-inspection.gov.in',
      orgRole: 'auditor',
      status: 'active',
      lastActiveAt: isoOffsetMinutes(-120),
      skills: ['ISO 27001', 'SOC 2 Audit'],
      allocationPct: null,
      expiresAt: isoOffsetDays(24),
      clientFacing: false,
    },
    // Additional directory users for realism (bench, invited, deactivated)
    {
      id: 'u-bench-1',
      name: 'Ishaan Chatterjee',
      email: 'ishaan@meridianfin.io',
      orgRole: 'member',
      status: 'active',
      lastActiveAt: isoOffsetDays(-1),
      skills: ['Java 21', 'Spring Boot', 'Oracle DB'],
      grade: 'L4',
      costCentre: 'CC-ENG-03',
      costRate: 2250,
      billingRate: 4300,
      salary: '₹17,80,000 / yr',
      allocationPct: 30,
      leaveReason: 'Annual family travel (26 Nov - 02 Dec)',
      clientFacing: false,
      linkedBots: { slack: true, teams: false, whatsapp: false },
    },
    {
      id: 'u-invited-1',
      name: 'Rhea Dsouza',
      email: 'rhea.dsouza@meridianfin.io',
      orgRole: 'member',
      status: 'invited',
      lastActiveAt: null,
      inviteExpiresAt: isoOffsetDays(5),
      skills: ['Product Design', 'Accessibility'],
      grade: 'L4',
      costCentre: 'CC-DES-01',
      costRate: 2400,
      billingRate: 4500,
      salary: '₹18,90,000 / yr',
      allocationPct: 0,
      clientFacing: false,
    },
    {
      id: 'u-deactivated-1',
      name: 'Pranav Kulkarni',
      email: 'pranav.former@meridianfin.io',
      orgRole: 'member',
      status: 'deactivated',
      lastActiveAt: isoOffsetDays(-18),
      skills: ['Legacy COBOL'],
      grade: 'L5',
      costCentre: 'CC-ENG-01',
      costRate: 3100,
      billingRate: 5400,
      salary: '₹26,50,000 / yr',
      allocationPct: 0,
      clientFacing: false,
    },
  ];

  const roles = [
    { id: 'owner', name: 'Owner', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.owner },
    { id: 'admin', name: 'Admin', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.admin },
    { id: 'pmo', name: 'PMO / Portfolio Manager', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.pmo },
    { id: 'exec', name: 'Executive Viewer', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.exec },
    { id: 'finance', name: 'Finance Manager', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.finance },
    { id: 'resource', name: 'Resource Manager', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.resource },
    { id: 'member', name: 'Member', type: 'org', isSystem: true, permissions: ORG_ROLE_GRANTS.member },
    { id: 'pm', name: 'Project Manager', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.pm },
    { id: 'lead', name: 'Team Lead / Scrum Master', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.lead },
    { id: 'po', name: 'Product Owner', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.po },
    { id: 'contributor', name: 'Contributor', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.contributor },
    { id: 'qa', name: 'QA / Tester', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.qa },
    { id: 'viewer', name: 'Project Viewer', type: 'project', isSystem: true, permissions: PROJECT_ROLE_GRANTS.viewer },
    { id: 'client', name: 'Client', type: 'external', isSystem: true, permissions: PROJECT_ROLE_GRANTS.client },
    { id: 'guest', name: 'Guest Collaborator', type: 'external', isSystem: true, permissions: PROJECT_ROLE_GRANTS.guest },
    { id: 'auditor', name: 'Auditor', type: 'external', isSystem: true, permissions: ORG_ROLE_GRANTS.auditor },
    {
      id: 'role-custom-rel-coord',
      name: 'Release Coordinator',
      type: 'project',
      isSystem: false,
      description: 'Coordinates release readiness, status reports, and test sign-offs without budget control.',
      permissions: {
        'project.overview.view': 'project',
        'story.view': 'project',
        'release.manage': 'project',
        'deliverable.approve': 'project',
        'test.manage': 'read',
        'status.report.publish': 'project',
        'ai.log.view': 'read',
      },
    },
  ];

  const projects = [
    {
      id: 'proj-core',
      code: 'CBM',
      name: 'Core Banking Migration',
      portfolio: 'Banking Clients',
      methodology: 'Scrum',
      rag: 'amber',
      startDate: '2026-08-01',
      targetDate: '2026-12-22',
      slipDays: 4,
      slipReason: 'UAT sign-off delayed by HSM certificate rotation and 3 open critical defects.',
      budgetTotal: 4850000,
      budgetSpent: 3412500,
      budgetForecast: 4980000,
      clientForecastVisible: true,
      portalBranding: {
        clientName: 'Dakshin Cooperative Bank',
        accentLabel: 'CBM Delivery Portal',
      },
      aiAutonomy: 'suggest_with_approval',
      status: 'active',
    },
    {
      id: 'proj-transit',
      code: 'STP',
      name: 'Smart Transit Portal',
      portfolio: 'Smart City Programme',
      methodology: 'Hybrid',
      rag: 'green',
      startDate: '2026-09-10',
      targetDate: '2027-01-30',
      slipDays: 0,
      slipReason: 'On track across all Q4 sprint milestones.',
      budgetTotal: 3200000,
      budgetSpent: 1584000,
      budgetForecast: 3110000,
      clientForecastVisible: true,
      portalBranding: {
        clientName: 'Metro Transit Authority',
        accentLabel: 'STP Civic Portal',
      },
      aiAutonomy: 'read_only',
      status: 'active',
    },
    {
      id: 'proj-merch',
      code: 'MPV',
      name: 'Merchant Payouts v3',
      portfolio: 'Banking Clients',
      methodology: 'Kanban',
      rag: 'red',
      startDate: '2026-07-15',
      targetDate: '2026-12-08',
      slipDays: 9,
      slipReason: 'Settlement batch throughput regression under peak load testing.',
      budgetTotal: 2750000,
      budgetSpent: 2890000,
      budgetForecast: 3150000,
      clientForecastVisible: false,
      portalBranding: {
        clientName: 'Internal Product',
        accentLabel: 'Merchant Payouts Portal',
      },
      aiAutonomy: 'suggest_with_approval',
      status: 'active',
    },
    {
      id: 'proj-legacy',
      code: 'LVC',
      name: 'Legacy Vault Cleanup',
      portfolio: 'Internal Compliance',
      methodology: 'Kanban',
      rag: 'amber',
      startDate: '2026-10-01',
      targetDate: '2026-12-31',
      slipDays: 3,
      slipReason: 'Awaiting Project Manager assignment after previous PM transitioned.',
      budgetTotal: 940000,
      budgetSpent: 312000,
      budgetForecast: 910000,
      clientForecastVisible: false,
      portalBranding: null,
      aiAutonomy: 'off',
      status: 'active',
    },
  ];

  const projectMembers = [
    // Core Banking Migration (full coverage of project & external roles)
    { projectId: 'proj-core', userId: 'u-pm', projectRole: 'pm', addedAt: '2026-08-01', clientFacing: true },
    { projectId: 'proj-core', userId: 'u-lead', projectRole: 'lead', addedAt: '2026-08-02', clientFacing: true },
    { projectId: 'proj-core', userId: 'u-po', projectRole: 'po', addedAt: '2026-08-02', clientFacing: true },
    { projectId: 'proj-core', userId: 'u-contrib', projectRole: 'contributor', addedAt: '2026-08-04', clientFacing: false },
    { projectId: 'proj-core', userId: 'u-qa', projectRole: 'qa', addedAt: '2026-08-05', clientFacing: false },
    { projectId: 'proj-core', userId: 'u-viewer', projectRole: 'viewer', addedAt: '2026-08-12', clientFacing: false },
    { projectId: 'proj-core', userId: 'u-client', projectRole: 'client', addedAt: '2026-08-15', expiresAt: null, clientFacing: true },
    { projectId: 'proj-core', userId: 'u-guest', projectRole: 'guest', addedAt: '2026-09-01', expiresAt: isoOffsetDays(83), clientFacing: false },
    { projectId: 'proj-core', userId: 'u-auditor', projectRole: 'auditor', addedAt: '2026-11-01', expiresAt: isoOffsetDays(24), clientFacing: false },
    { projectId: 'proj-core', userId: 'u-bench-1', projectRole: 'contributor', addedAt: '2026-09-12', clientFacing: false },

    // Smart Transit Portal (note: u-contrib & u-qa are NOT in proj-transit -> triggers R07 404 + Request Access!)
    { projectId: 'proj-transit', userId: 'u-pm', projectRole: 'pm', addedAt: '2026-09-10', clientFacing: true },
    { projectId: 'proj-transit', userId: 'u-lead', projectRole: 'lead', addedAt: '2026-09-10', clientFacing: true },
    { projectId: 'proj-transit', userId: 'u-client', projectRole: 'client', addedAt: '2026-09-18', expiresAt: null, clientFacing: true },

    // Merchant Payouts v3 (R06 Finance Manager Siddharth is Contributor here + Karthik Member is Contributor!)
    { projectId: 'proj-merch', userId: 'u-pm', projectRole: 'pm', addedAt: '2026-07-15', clientFacing: true },
    { projectId: 'proj-merch', userId: 'u-finance', projectRole: 'contributor', addedAt: '2026-07-18', clientFacing: false },
    { projectId: 'proj-merch', userId: 'u-member', projectRole: 'contributor', addedAt: '2026-07-20', clientFacing: false },
    { projectId: 'proj-merch', userId: 'u-qa', projectRole: 'qa', addedAt: '2026-07-22', clientFacing: false },

    // Legacy Vault Cleanup — intentionally ZERO PMs (R05 demo!)
    { projectId: 'proj-legacy', userId: 'u-lead', projectRole: 'lead', addedAt: '2026-10-01', clientFacing: false },
    { projectId: 'proj-legacy', userId: 'u-contrib', projectRole: 'contributor', addedAt: '2026-10-03', clientFacing: false },
  ];

  const stories = [
    {
      id: 'st-101',
      projectId: 'proj-core',
      code: 'CBM-101',
      epic: 'Ledger Cutover',
      title: 'Implement idempotent NEFT settlement replay queue',
      description: 'Ensure duplicate webhook deliveries never post double ledger entries during failover.',
      acceptanceCriteria: '1. Unique idempotency key enforced per settlement batch.\n2. Replay tests pass 10,000 events with zero duplicates.',
      status: 'in_progress',
      priority: 'High',
      points: 8,
      sprint: 'Sprint 14',
      createdBy: 'u-po',
      assigneeIds: ['u-contrib'],
      clientVisible: true,
      sharedWithGuestIds: ['u-guest'],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 22.5,
      hoursBreakdown: [
        { userId: 'u-contrib', name: 'Devansh Patel', hours: 18.0 },
        { userId: 'u-lead', name: 'Arjun Verma', hours: 4.5 },
      ],
      internalComments: [
        {
          id: 'c-int-1',
          authorId: 'u-lead',
          authorName: 'Arjun Verma',
          body: 'Margin is tight on this sprint, keep Devansh focused on idempotency indexes before client demo.',
          createdAt: isoOffsetMinutes(-210),
        },
      ],
      clientComments: [
        {
          id: 'c-cli-1',
          authorId: 'u-pm',
          authorName: 'Aditi Sharma',
          body: 'Settlement queue failover architecture verified in staging; ready for UAT rehearsal next week.',
          createdAt: isoOffsetMinutes(-140),
        },
      ],
    },
    {
      id: 'st-102',
      projectId: 'proj-core',
      code: 'CBM-102',
      epic: 'Security & HSM',
      title: 'Rotate HSM signing keys in sandbox cluster',
      description: 'Update PKCS#11 provider rotation policy with partner security engineer.',
      acceptanceCriteria: 'New dual-control key ceremony documented and verified in staging.',
      status: 'ready_for_review',
      priority: 'Critical',
      points: 5,
      sprint: 'Sprint 14',
      createdBy: 'u-pm',
      assigneeIds: ['u-guest', 'u-contrib'],
      clientVisible: true,
      sharedWithGuestIds: ['u-guest'],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 14.0,
      hoursBreakdown: [
        { userId: 'u-guest', name: 'Farhan Siddiqui (Guest)', hours: 9.5 },
        { userId: 'u-contrib', name: 'Devansh Patel', hours: 4.5 },
      ],
      internalComments: [
        {
          id: 'c-int-2',
          authorId: 'u-pm',
          authorName: 'Aditi Sharma',
          body: 'Internal reminder: audit cost variance on vendor HSM hours at month end.',
          createdAt: isoOffsetMinutes(-90),
        },
      ],
      clientComments: [],
    },
    {
      id: 'st-103',
      projectId: 'proj-core',
      code: 'CBM-103',
      epic: 'Core Reconciliation',
      title: 'Internal schema vacuum and partition pruning runbook',
      description: 'Internal database ops cleanup not meant for client portal.',
      acceptanceCriteria: 'Automated pg_partman retention cron passes staging soak.',
      status: 'todo',
      priority: 'Medium',
      points: 3,
      sprint: 'Sprint 14',
      createdBy: 'u-lead',
      assigneeIds: ['u-deactivated-1'],
      clientVisible: false,
      sharedWithGuestIds: [],
      isPrivate: false,
      ownerInactive: true,
      hoursTotal: 6.0,
      hoursBreakdown: [{ userId: 'u-deactivated-1', name: 'Pranav Kulkarni', hours: 6.0 }],
      internalComments: [],
      clientComments: [],
    },
    {
      id: 'st-104',
      projectId: 'proj-core',
      code: 'CBM-104',
      epic: 'UAT Readiness',
      title: 'Verify ISO-20022 statement XML export precision',
      description: 'Ensure decimal rounding matches RBI reporting guidelines across 4 decimals.',
      acceptanceCriteria: '',
      status: 'qa',
      priority: 'High',
      points: 5,
      sprint: 'Sprint 14',
      createdBy: 'u-po',
      assigneeIds: ['u-qa'],
      clientVisible: false,
      sharedWithGuestIds: [],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 11.5,
      hoursBreakdown: [{ userId: 'u-qa', name: 'Tanya Kapoor', hours: 11.5 }],
      internalComments: [],
      clientComments: [],
    },
    {
      id: 'st-105',
      projectId: 'proj-core',
      code: 'CBM-105',
      epic: 'Personal Prep',
      title: 'Private 1:1 career calibration notes (Devansh)',
      description: 'Personal reminder kept private from PM, Admin, and AI agents (§5.6).',
      acceptanceCriteria: '',
      status: 'todo',
      priority: 'Low',
      points: 1,
      sprint: 'Sprint 14',
      createdBy: 'u-contrib',
      assigneeIds: ['u-contrib'],
      clientVisible: false,
      sharedWithGuestIds: [],
      isPrivate: true,
      ownerInactive: false,
      hoursTotal: 0,
      hoursBreakdown: [],
      internalComments: [],
      clientComments: [],
    },
    {
      id: 'st-201',
      projectId: 'proj-transit',
      code: 'STP-201',
      epic: 'Commuter Pass',
      title: 'UPI AutoPay renewal webhook verification',
      description: 'Validate recurring pass debit mandates in city transit portal.',
      acceptanceCriteria: 'Webhook signature check passes replay and invalid-HMAC tests.',
      status: 'in_progress',
      priority: 'High',
      points: 5,
      sprint: 'Sprint 8',
      createdBy: 'u-pm',
      assigneeIds: ['u-lead'],
      clientVisible: true,
      sharedWithGuestIds: [],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 16.5,
      hoursBreakdown: [{ userId: 'u-lead', name: 'Arjun Verma', hours: 16.5 }],
      internalComments: [],
      clientComments: [],
    },
    {
      id: 'st-301',
      projectId: 'proj-merch',
      code: 'MPV-301',
      epic: 'Payout Ledger',
      title: 'Export GST reconciliation column mapping in payout CSV',
      description: 'Allows Finance & Contributors to verify settlement tax fields.',
      acceptanceCriteria: 'CSV totals tie out within 0.01 against ledger.',
      status: 'in_progress',
      priority: 'High',
      points: 5,
      sprint: 'Kanban Flow',
      createdBy: 'u-finance',
      assigneeIds: ['u-finance', 'u-member'],
      clientVisible: false,
      sharedWithGuestIds: [],
      isPrivate: false,
      ownerInactive: false,
      hoursTotal: 9.0,
      hoursBreakdown: [
        { userId: 'u-finance', name: 'Siddharth Iyer', hours: 4.5 },
        { userId: 'u-member', name: 'Karthik Subramanian', hours: 4.5 },
      ],
      internalComments: [],
      clientComments: [],
    },
  ];

  const clientRequests = [
    {
      id: 'creq-1',
      projectId: 'proj-core',
      title: 'Add branch-code filter on daily treasury reconciliation PDF',
      description: 'Branch regional officers asked to export filtered daily totals per zone.',
      priority: 'High',
      requestedBy: 'u-client',
      requestedByName: 'Suresh Raghavan (Client)',
      status: 'pending',
      createdAt: isoOffsetMinutes(-320),
    },
  ];

  const deliverables = [
    {
      id: 'del-1',
      projectId: 'proj-core',
      milestone: 'Milestone 3: Core Settlement Cutover',
      title: 'NEFT/RTGS Sandbox Failover Sign-Off Package',
      dueDate: '2026-12-04',
      status: 'Ready for review',
      clientVisible: true,
      summary: 'Includes replay harness benchmarks, dual-HSM key verification, and rollback drill log.',
    },
    {
      id: 'del-2',
      projectId: 'proj-core',
      milestone: 'Milestone 2: Identity & Audit Trail',
      title: 'SOC 2 Access Matrix Sign-Off Report',
      dueDate: '2026-11-18',
      status: 'Approved',
      clientVisible: true,
      summary: 'Approved by Dakshin Bank CISO team.',
    },
    {
      id: 'del-3',
      projectId: 'proj-transit',
      milestone: 'Milestone 1: Civic Pass Beta',
      title: 'Commuter Web Accessibility Conformance Report',
      dueDate: '2026-12-10',
      status: 'Ready for review',
      clientVisible: true,
      summary: 'WCAG 2.2 AA audit package for Metro Transit Authority.',
    },
  ];

  const accessRequests = [
    {
      id: 'ar-1',
      projectId: 'proj-transit',
      projectName: 'Smart Transit Portal',
      requesterId: 'u-contrib',
      requesterName: 'Devansh Patel',
      requesterEmail: 'devansh@meridianfin.io',
      reason: 'Need access to inspect shared UI design tokens from transit portal components.',
      status: 'pending',
      createdAt: isoOffsetMinutes(-85),
    },
    {
      id: 'ar-2',
      projectId: 'proj-core',
      projectName: 'Core Banking Migration',
      requesterId: 'u-member',
      requesterName: 'Karthik Subramanian',
      requesterEmail: 'karthik@meridianfin.io',
      reason: 'Assisting Arjun with Kafka partition recovery benchmarks.',
      status: 'pending',
      createdAt: isoOffsetMinutes(-25),
    },
  ];

  const aiActions = [
    {
      id: 'ai-1',
      projectId: 'proj-core',
      title: 'Re-estimate CBM-104 to 8 points based on historical ISO-20022 test cycles',
      domain: 'backlog',
      actorUserId: 'u-po',
      actorName: 'Priya Menon (Product Owner)',
      pausedDueToPmLoss: false,
      status: 'pending',
      createdAt: isoOffsetMinutes(-35),
    },
    {
      id: 'ai-2',
      projectId: 'proj-core',
      title: 'Flag blocker dependency between CBM-102 HSM rotation and Sprint 14 cutover',
      domain: 'sprint',
      actorUserId: 'u-lead',
      actorName: 'Arjun Verma (Team Lead)',
      pausedDueToPmLoss: false,
      status: 'pending',
      createdAt: isoOffsetMinutes(-12),
    },
    {
      id: 'ai-3',
      projectId: 'proj-core',
      title: 'Weekly automated SLA risk digest schedule',
      domain: 'schedule',
      actorUserId: 'u-deactivated-1',
      actorName: 'Pranav Kulkarni (Former PM)',
      pausedDueToPmLoss: true,
      status: 'paused',
      createdAt: isoOffsetDays(-3),
    },
  ];

  const bugs = [
    { id: 'bug-1', projectId: 'proj-core', code: 'BUG-41', title: 'Timeout when rotating dual HSM keys under 50 concurrent TLS handshakes', severity: 'Critical', status: 'Open', createdBy: 'u-qa', assigneeIds: ['u-contrib'], clientVisible: false },
    { id: 'bug-2', projectId: 'proj-core', code: 'BUG-42', title: 'ISO XML footer omits timezone offset in daylight overlap', severity: 'High', status: 'QA failed', createdBy: 'u-qa', assigneeIds: ['u-contrib'], clientVisible: false },
    { id: 'bug-3', projectId: 'proj-core', code: 'BUG-43', title: 'Client status badge truncates on 320px viewport', severity: 'Medium', status: 'Resolved', createdBy: 'u-qa', assigneeIds: ['u-contrib'], clientVisible: true },
  ];

  const testRuns = [
    { id: 'tr-1', projectId: 'proj-core', name: 'NEFT Replay & Failover Suite', passed: 42, failed: 2, pending: 4, owner: 'Tanya Kapoor' },
    { id: 'tr-2', projectId: 'proj-core', name: 'ISO-20022 XML Compliance Suite', passed: 29, failed: 1, pending: 0, owner: 'Tanya Kapoor' },
  ];

  const auditLogs = [
    {
      id: 'aud-1',
      timestamp: isoOffsetMinutes(-12),
      actorName: 'Vikram Nair',
      actorEmail: 'vikram@meridianfin.io',
      action: 'role.custom.updated',
      target: 'Release Coordinator',
      projectId: null,
      details: 'Added deliverable.approve (project)',
      beforeValue: 'deliverable.approve: none',
      afterValue: 'deliverable.approve: project',
    },
    {
      id: 'aud-2',
      timestamp: isoOffsetMinutes(-48),
      actorName: 'Aditi Sharma',
      actorEmail: 'aditi@meridianfin.io',
      action: 'member.external.invited',
      target: 'farhan@ciphersec-partners.in',
      projectId: 'proj-core',
      details: 'Guest access granted for 90 days',
      beforeValue: 'none',
      afterValue: 'guest (expires +90d)',
    },
    {
      id: 'aud-3',
      timestamp: isoOffsetMinutes(-95),
      actorName: 'Vikram Nair',
      actorEmail: 'vikram@meridianfin.io',
      action: 'user.deactivated',
      target: 'pranav.former@meridianfin.io',
      projectId: null,
      details: 'Revoked active session tokens and Slack bot link',
      beforeValue: 'status: active',
      afterValue: 'status: deactivated',
    },
    {
      id: 'aud-4',
      timestamp: isoOffsetMinutes(-180),
      actorName: 'Ananya Deshmukh',
      actorEmail: 'ananya@meridianfin.io',
      action: 'security.policy.updated',
      target: '2FA Enforcement',
      projectId: null,
      details: 'Mandatory WebAuthn/TOTP enabled for all internal roles',
      beforeValue: 'optional',
      afterValue: 'required',
    },
  ];

  const invites = [
    {
      id: 'inv-1',
      token: 'inv-demo-valid',
      email: 'rhea.dsouza@meridianfin.io',
      orgRole: 'member',
      projectId: 'proj-core',
      projectRole: 'contributor',
      message: 'Welcome to PLAN IQ and the Core Banking Migration design stream.',
      expiresAt: isoOffsetDays(5),
      status: 'pending',
    },
    {
      id: 'inv-2',
      token: 'inv-demo-expired',
      email: 'expired.invite@meridianfin.io',
      orgRole: 'member',
      projectId: null,
      projectRole: null,
      message: 'Older invite past 7-day window.',
      expiresAt: isoOffsetDays(-2),
      status: 'expired',
    },
  ];

  const notifications = [
    {
      id: 'not-1',
      audience: 'internal',
      projectId: 'proj-core',
      title: 'CBM-102 HSM key rotation moved to Ready for review',
      internalDetail: 'Cost variance warning: vendor logged 9.5h.',
      clientSafeSummary: 'Milestone deliverable NEFT/RTGS Sandbox Failover Package is ready for your review.',
      createdAt: isoOffsetMinutes(-15),
    },
    {
      id: 'not-2',
      audience: 'all',
      projectId: 'proj-core',
      title: 'Client deliverable awaiting approval',
      internalDetail: 'Internal review notes by Priya Menon attached.',
      clientSafeSummary: 'Please review Milestone 3 deliverable in your Client Portal.',
      createdAt: isoOffsetMinutes(-55),
    },
  ];

  const teamHealth = {
    'proj-core': {
      memberCount: 10,
      suppressed: false,
      score: 78,
      trend: '+3 points vs last sprint',
      summary: 'Sustainable workload across 10 active contributors; watch QA bottleneck before cutover.',
    },
    'proj-transit': {
      memberCount: 3,
      suppressed: true,
      message: 'Not enough people to show safely',
    },
    'proj-merch': {
      memberCount: 4,
      suppressed: true,
      message: 'Not enough people to show safely',
    },
    'proj-legacy': {
      memberCount: 2,
      suppressed: true,
      message: 'Not enough people to show safely',
    },
  };

  return {
    org: {
      id: 'org-meridian',
      name: 'Meridian FinTech Systems',
      timezone: 'Asia/Kolkata (IST)',
      workingDays: 'Mon – Fri',
      planTier: 'enterprise', // 'starter' | 'professional' | 'enterprise'
      seatLimit: 18,
      externalLimit: 25,
      requireCompanyDomain: false,
      membersCanCreateProjects: true,
      allowGuestTimeLog: true,
      aiMaxAutonomy: 'suggest_with_approval',
      aiOrgEnabled: true,
      allowedCompanyDomain: 'meridianfin.io',
    },
    users,
    roles,
    projects,
    projectMembers,
    stories,
    clientRequests,
    deliverables,
    accessRequests,
    aiActions,
    bugs,
    testRuns,
    auditLogs,
    invites,
    notifications,
    teamHealth,
    dashboardLayouts: {},
    timesheets: [
      { id: 'ts-1', projectId: 'proj-core', userId: 'u-contrib', userName: 'Devansh Patel', storyCode: 'CBM-101', date: '2026-11-25', hours: 7.5, billable: true, status: 'pending' },
      { id: 'ts-2', projectId: 'proj-core', userId: 'u-qa', userName: 'Tanya Kapoor', storyCode: 'CBM-104', date: '2026-11-25', hours: 6.5, billable: true, status: 'approved' },
      { id: 'ts-3', projectId: 'proj-core', userId: 'u-guest', userName: 'Farhan Siddiqui (Guest)', storyCode: 'CBM-102', date: '2026-11-24', hours: 4.5, billable: true, status: 'approved' },
      { id: 'ts-4', projectId: 'proj-merch', userId: 'u-finance', userName: 'Siddharth Iyer', storyCode: 'MPV-301', date: '2026-11-25', hours: 4.5, billable: false, status: 'pending' },
      { id: 'ts-5', projectId: 'proj-merch', userId: 'u-member', userName: 'Karthik Subramanian', storyCode: 'MPV-301', date: '2026-11-25', hours: 4.5, billable: true, status: 'pending' },
    ],
    removedProjectAlerts: [],
  };
}
