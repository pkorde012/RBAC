import { serializeStoryForViewer, serializeTimeLogForViewer } from './serializers';

/**
 * Generates realistic widget payloads for the 26 org widgets and 23 project widgets,
 * respecting viewer visibility and never including private tasks of other users (§5.6).
 */
export function buildWidgetsPayload({ context, projectId, store, user, permissions }) {
  const activeUsers = store.users.filter((u) => u.status === 'active');
  const invitedUsers = store.users.filter((u) => u.status === 'invited');

  if (context === 'org') {
    const allowedProjects = store.projects.filter((proj) => {
      if (['owner', 'admin', 'pmo', 'exec', 'finance'].includes(user.orgRole)) return true;
      return store.projectMembers.some((m) => m.projectId === proj.id && m.userId === user.id);
    });

    const allStories = store.stories
      .map((s) => serializeStoryForViewer(s, permissions, user, store.projectMembers))
      .filter(Boolean);

    return {
      orgHealth: {
        activeProjects: store.projects.length,
        onTrackCount: store.projects.filter((p) => p.rag === 'green').length,
        atRiskCount: store.projects.filter((p) => p.rag !== 'green').length,
        uptimePct: '99.94%',
        policyScore: '94 / 100',
      },
      seatsVsPlan: {
        internalUsed: activeUsers.filter((u) => !['client', 'guest', 'auditor'].includes(u.orgRole)).length,
        seatLimit: store.org.seatLimit,
        externalUsed: store.users.filter((u) => ['client', 'guest', 'auditor'].includes(u.orgRole)).length,
        externalLimit: store.org.externalLimit,
        planTier: store.org.planTier,
      },
      billingStatus: {
        planName: `${store.org.planTier[0].toUpperCase()}${store.org.planTier.slice(1)} Annual`,
        monthlyRunRate: store.org.planTier === 'starter' ? '₹24,000' : store.org.planTier === 'professional' ? '₹68,500' : '₹1,42,000',
        nextInvoiceDate: '01 Dec 2026',
        status: 'Paid & current',
      },
      securityAlerts: {
        alerts: [
          { id: 'sa-1', severity: 'warning', title: 'Personal email domain invited recently', detail: 'Domain verification recommended under Security policy.' },
          { id: 'sa-2', severity: 'info', title: '2FA enforced for 100% of active internal seats', detail: 'WebAuthn & TOTP verified.' },
        ],
      },
      portfolioRag: {
        projects: allowedProjects.map((p) => ({
          id: p.id,
          code: p.code,
          name: p.name,
          portfolio: p.portfolio,
          rag: p.rag,
          targetDate: p.targetDate,
        })),
      },
      pendingInvites: {
        invites: invitedUsers.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          orgRole: u.orgRole,
          inviteExpiresAt: u.inviteExpiresAt,
        })),
      },
      integrationsStatus: {
        items: [
          { name: 'GitHub Enterprise', status: 'Connected', lastSync: '4m ago' },
          { name: 'Slack Workspace', status: 'Connected', lastSync: '1m ago' },
          { name: 'Okta SAML SSO', status: 'Healthy', lastSync: '12m ago' },
          { name: 'Microsoft Teams', status: 'Action needed', lastSync: 'Token expiring' },
        ],
      },
      recentAuditEvents: {
        events: store.auditLogs.slice(0, 4),
      },
      slipPrediction: {
        projects: store.projects
          .filter((p) => p.slipDays > 0)
          .map((p) => ({ id: p.id, name: p.name, slipDays: p.slipDays, slipReason: p.slipReason, rag: p.rag })),
      },
      utilisationByTeam: {
        teams: [
          { team: 'Core Engineering', utilisation: 92 },
          { team: 'Payment Platforms', utilisation: 86 },
          { team: 'QA & Automation', utilisation: 79 },
          { team: 'Design & Product', utilisation: 68 },
        ],
      },
      openRisks: {
        items: [
          { id: 'r-1', project: 'Core Banking Migration', title: 'HSM certificate cutover dependency', severity: 'High', owner: 'Aditi Sharma' },
          { id: 'r-2', project: 'Merchant Payouts v3', title: 'Batch throughput regression', severity: 'Critical', owner: 'Aditi Sharma' },
          { id: 'r-3', project: 'Legacy Vault Cleanup', title: 'No PM currently assigned (R05)', severity: 'Medium', owner: 'Unassigned' },
        ],
      },
      budgetBurnTop5: {
        projects: store.projects.map((p) => ({
          id: p.id,
          name: p.name,
          spentPct: Math.round((p.budgetSpent / p.budgetTotal) * 100),
          budgetTotal: p.budgetTotal,
          budgetSpent: p.budgetSpent,
        })),
      },
      top5Risks: {
        items: [
          { id: 'tr-1', title: 'Merchant Payouts SLA overrun (+9d projected)', impact: 'High', project: 'Merchant Payouts v3' },
          { id: 'tr-2', title: 'Core Banking dual-HSM key ceremony window', impact: 'High', project: 'Core Banking Migration' },
          { id: 'tr-3', title: 'RBI XML rounding precision verification', impact: 'Medium', project: 'Core Banking Migration' },
        ],
      },
      milestoneForecast: {
        milestones: [
          { name: 'NEFT/RTGS Sandbox Failover', project: 'Core Banking Migration', target: '04 Dec 2026', forecast: '08 Dec 2026', status: 'At risk' },
          { name: 'Civic Pass Beta Release', project: 'Smart Transit Portal', target: '10 Dec 2026', forecast: '09 Dec 2026', status: 'On track' },
          { name: 'Payouts v3 Production Cutover', project: 'Merchant Payouts v3', target: '08 Dec 2026', forecast: '17 Dec 2026', status: 'Slipping' },
        ],
      },
      aiWeeklySummary: {
        summary:
          'Portfolio velocity averaged 34.5 points/sprint. Two Banking Clients projects carry combined budget variance of +6.2%; Smart Transit Portal remains ahead of baseline by 1 day.',
        generatedAt: 'Updated 28m ago',
      },
      revenueVsCost: {
        rows: store.projects.map((p) => ({
          project: p.code,
          revenueLakhs: Number(((p.budgetTotal * 1.24) / 100000).toFixed(1)),
          costLakhs: Number((p.budgetSpent / 100000).toFixed(1)),
        })),
      },
      unbilledHours: {
        hours: 184.5,
        estimatedValue: '₹11,42,800',
        projectCount: 3,
      },
      timesheetsPending: {
        pendingCount: store.timesheets.filter((t) => t.status === 'pending').length,
        totalHours: store.timesheets
          .filter((t) => t.status === 'pending')
          .reduce((sum, t) => sum + t.hours, 0),
        cutoffDate: '30 Nov 2026',
      },
      budgetOverruns: {
        projects: store.projects
          .filter((p) => p.budgetSpent / p.budgetTotal >= 0.7)
          .map((p) => ({
            id: p.id,
            name: p.name,
            pct: Math.round((p.budgetSpent / p.budgetTotal) * 100),
            spent: p.budgetSpent,
            total: p.budgetTotal,
          })),
      },
      bench: {
        people: store.users
          .filter((u) => typeof u.allocationPct === 'number' && u.allocationPct < 50 && u.status === 'active')
          .map((u) => ({ id: u.id, name: u.name, allocationPct: u.allocationPct, skills: u.skills.slice(0, 2) })),
      },
      overAllocated: {
        people: store.users
          .filter((u) => typeof u.allocationPct === 'number' && u.allocationPct > 100 && u.status === 'active')
          .map((u) => ({ id: u.id, name: u.name, allocationPct: u.allocationPct })),
      },
      upcomingLeave: {
        entries: store.users
          .filter((u) => u.leaveReason)
          .map((u) => ({
            id: u.id,
            name: u.name,
            dates: '27 Nov – 02 Dec',
            reason: user.orgRole === 'resource' || u.id === user.id ? u.leaveReason : 'Unavailable',
          })),
      },
      openStaffingRequests: {
        requests: [
          { id: 'sr-1', project: 'Core Banking Migration', skill: 'PostgreSQL Tuning', requestedBy: 'Aditi Sharma', hoursPerWeek: 20 },
          { id: 'sr-2', project: 'Legacy Vault Cleanup', skill: 'Project Manager (urgent R05)', requestedBy: 'Meera Kulkarni', hoursPerWeek: 15 },
        ],
      },
      myTasksToday: {
        tasks: allStories.filter((s) => s.assigneeIds?.includes(user.id) || s.createdBy === user.id).slice(0, 5),
      },
      myProjects: {
        projects: allowedProjects.map((p) => {
          const membership = store.projectMembers.find((m) => m.projectId === p.id && m.userId === user.id);
          return {
            id: p.id,
            name: p.name,
            code: p.code,
            rag: p.rag,
            role: membership?.projectRole || user.orgRole,
          };
        }),
      },
      mentions: {
        items: [
          { id: 'm-1', author: 'Aditi Sharma', context: 'CBM-101', excerpt: 'Please validate failover timings before Thursday demo.', time: '35m ago' },
          { id: 'm-2', author: 'Priya Menon', context: 'MPV-301', excerpt: 'Confirmed tax export columns match spec.', time: '2h ago' },
        ],
      },
    };
  }

  // Project-context widgets
  const project = store.projects.find((p) => p.id === projectId) || store.projects[0];
  const stories = store.stories
    .filter((s) => s.projectId === project.id)
    .map((s) => serializeStoryForViewer(s, permissions, user, store.projectMembers))
    .filter(Boolean);

  const projectBugs = store.bugs.filter((b) => b.projectId === project.id);
  const projectTests = store.testRuns.filter((t) => t.projectId === project.id);
  const projectAi = store.aiActions.filter((a) => a.projectId === project.id);
  const projectTimesheets = store.timesheets
    .filter((t) => t.projectId === project.id)
    .map((t) => serializeTimeLogForViewer(t, permissions, user, store.users))
    .filter(Boolean);

  const canSeeBudget =
    Boolean(permissions['budget.view.project']) || ['owner', 'finance', 'pmo'].includes(user.orgRole);

  return {
    projectHealth: {
      name: project.name,
      rag: project.rag,
      methodology: project.methodology,
      targetDate: project.targetDate,
      hasZeroPm: !store.projectMembers.some((m) => m.projectId === project.id && m.projectRole === 'pm'),
    },
    delayPrediction: {
      slipDays: project.slipDays,
      reason: project.slipReason,
    },
    sprintBurndown: {
      series: [
        { day: 'Day 1', ideal: 40, actual: 40 },
        { day: 'Day 3', ideal: 32, actual: 36 },
        { day: 'Day 5', ideal: 24, actual: 29 },
        { day: 'Day 7', ideal: 16, actual: 22 },
        { day: 'Day 9', ideal: 8, actual: 16 },
      ],
    },
    blockers: {
      items: [
        ...stories
          .filter((s) => s.priority === 'Critical' || s.ownerInactive)
          .map((s) => ({
            id: s.id,
            code: s.code,
            title: s.title,
            note: s.ownerInactive ? 'Owner inactive (R03)' : 'Critical sprint item',
          })),
        { id: 'blk-hsm', code: 'DEP-07', title: 'Staging HSM dual-custody sign-off window', note: 'Awaiting partner security slot' },
      ],
    },
    aiActionsWaiting: {
      actions: projectAi,
    },
    budgetVsActual: canSeeBudget
      ? {
          budgetTotal: project.budgetTotal,
          budgetSpent: project.budgetSpent,
          budgetForecast: project.budgetForecast,
        }
      : null,
    sprintBoard: {
      counts: {
        todo: stories.filter((s) => s.status === 'todo').length,
        in_progress: stories.filter((s) => s.status === 'in_progress').length,
        qa: stories.filter((s) => s.status === 'qa' || s.status === 'ready_for_review').length,
        done: stories.filter((s) => s.status === 'done').length,
      },
    },
    teamWorkload: {
      members: [
        { name: 'Devansh Patel', points: 13, capacityPct: 85 },
        { name: 'Arjun Verma', points: 8, capacityPct: 100 },
        { name: 'Tanya Kapoor', points: 5, capacityPct: 80 },
      ],
    },
    standupSummary: {
      date: '27 Nov 2026',
      completed: 3,
      planned: 5,
      flaggedBlockers: 1,
      highlight: 'Devansh completed NEFT idempotency key migration; Tanya flagged ISO XML decimal test.',
    },
    timesheetsToApprove: {
      entries: projectTimesheets.filter((t) => t.status === 'pending'),
    },
    backlogHealth: {
      totalStories: stories.length,
      missingCriteria: stories.filter((s) => !s.acceptanceCriteria).length,
      clientRequestsPending: store.clientRequests.filter((r) => r.projectId === project.id && r.status === 'pending').length,
    },
    releaseScope: {
      releaseName: 'v2.4 Core Cutover RC1',
      committedStories: stories.length,
      readyStories: stories.filter((s) => s.status === 'ready_for_review' || s.status === 'done').length,
      targetDate: project.targetDate,
    },
    stakeholderFeedback: {
      requests: store.clientRequests.filter((r) => r.projectId === project.id),
      deliverables: store.deliverables.filter((d) => d.projectId === project.id),
    },
    myFocusToday: {
      tasks: stories.filter((s) => s.assigneeIds?.includes(user.id)),
    },
    mySprintTasks: {
      tasks: stories.filter((s) => s.assigneeIds?.includes(user.id) || s.createdBy === user.id),
    },
    prsAwaitingReview: {
      prs: [
        { id: 'pr-214', title: 'feat(neft): idempotent replay worker queue', repo: 'meridian/core-ledger', author: 'Devansh Patel' },
        { id: 'pr-219', title: 'fix(xml): 4-decimal RBI rounding formatter', repo: 'meridian/iso-gateway', author: 'Arjun Verma' },
      ],
    },
    timeLoggedThisWeek: {
      loggedHours: projectTimesheets.filter((t) => t.userId === user.id).reduce((s, t) => s + t.hours, 0) || 14.5,
      targetHours: 40,
    },
    testRunsInProgress: {
      runs: projectTests,
    },
    bugsBySeverity: {
      counts: {
        Critical: projectBugs.filter((b) => b.severity === 'Critical').length,
        High: projectBugs.filter((b) => b.severity === 'High').length,
        Medium: projectBugs.filter((b) => b.severity === 'Medium').length,
        Low: projectBugs.filter((b) => b.severity === 'Low').length,
      },
    },
    storiesReadyForTesting: {
      stories: stories.filter((s) => s.status === 'qa' || s.status === 'ready_for_review'),
    },
    projectOverview: {
      name: project.name,
      portfolio: project.portfolio,
      methodology: project.methodology,
      rag: project.rag,
      targetDate: project.targetDate,
      memberCount: store.projectMembers.filter((m) => m.projectId === project.id).length,
    },
    milestones: {
      items: store.deliverables.filter((d) => d.projectId === project.id),
    },
    latestStatusReport: {
      publishedAt: '25 Nov 2026',
      author: 'Aditi Sharma (PM)',
      rag: project.rag,
      headline: 'Failover benchmarks complete; awaiting HSM rotation confirmation before UAT window opens.',
    },
  };
}
