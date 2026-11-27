/**
 * Dashboard registries matching info.md §5.3 widget order for every internal org and project role.
 */

export const ORG_DASHBOARD_REGISTRY = {
  owner: ['orgHealth', 'seatsVsPlan', 'billingStatus', 'securityAlerts', 'portfolioRag'],
  admin: ['pendingInvites', 'integrationsStatus', 'securityAlerts', 'recentAuditEvents'],
  pmo: ['portfolioRag', 'slipPrediction', 'utilisationByTeam', 'openRisks', 'budgetBurnTop5'],
  exec: ['portfolioRag', 'top5Risks', 'milestoneForecast', 'aiWeeklySummary'],
  finance: ['revenueVsCost', 'unbilledHours', 'timesheetsPending', 'budgetOverruns'],
  resource: ['bench', 'overAllocated', 'upcomingLeave', 'openStaffingRequests'],
  member: ['myTasksToday', 'myProjects', 'mentions'],
};

export const PROJECT_DASHBOARD_REGISTRY = {
  pm: ['projectHealth', 'delayPrediction', 'sprintBurndown', 'blockers', 'aiActionsWaiting', 'budgetVsActual'],
  lead: ['sprintBoard', 'teamWorkload', 'blockers', 'standupSummary', 'timesheetsToApprove'],
  po: ['backlogHealth', 'releaseScope', 'stakeholderFeedback'],
  contributor: ['myFocusToday', 'mySprintTasks', 'prsAwaitingReview', 'timeLoggedThisWeek'],
  qa: ['testRunsInProgress', 'bugsBySeverity', 'storiesReadyForTesting'],
  viewer: ['projectOverview', 'milestones', 'latestStatusReport'],
};

export const WIDGET_METADATA = {
  // Org widgets
  orgHealth: { title: 'Organisation health summary', description: 'Overall delivery, security and seat compliance metrics' },
  seatsVsPlan: { title: 'Seats used vs plan', description: 'Licensed internal seats and external collaborator allocations' },
  billingStatus: { title: 'Billing status', description: 'Current plan tier, renewal date and invoice standing' },
  securityAlerts: { title: 'Security alerts', description: 'SSO posture, failed login spikes and policy changes' },
  portfolioRag: { title: 'Portfolio RAG summary', description: 'Health breakdown across active delivery portfolios' },
  pendingInvites: { title: 'Users pending invite', description: 'Open 7-day invitations awaiting acceptance' },
  integrationsStatus: { title: 'Integrations status', description: 'Slack, GitHub, Microsoft Teams and SSO sync health' },
  recentAuditEvents: { title: 'Recent audit events', description: 'Latest role edits, invites and security events' },
  slipPrediction: { title: 'Projects predicted to slip', description: 'Delivery initiatives flagged with schedule slippage risk' },
  utilisationByTeam: { title: 'Utilisation by team', description: 'Weekly allocated capacity by squad' },
  openRisks: { title: 'Open risks across projects', description: 'High-impact RAID items awaiting mitigation' },
  budgetBurnTop5: { title: 'Budget burn top 5', description: 'Fastest burning budgets across active projects' },
  top5Risks: { title: 'Top 5 risks', description: 'Highest severity delivery risks across the portfolio' },
  milestoneForecast: { title: 'Delivery forecast for key milestones', description: 'Projected completion dates vs baseline targets' },
  aiWeeklySummary: { title: 'AI weekly summary', description: 'Executive delivery digest compiled from project velocity' },
  revenueVsCost: { title: 'Revenue vs cost by project', description: 'Recognised billables against internal delivery cost' },
  unbilledHours: { title: 'Unbilled hours', description: 'Approved billable time awaiting invoicing' },
  timesheetsPending: { title: 'Timesheets pending approval', description: 'Hours submitted across projects not yet locked' },
  budgetOverruns: { title: 'Budget overruns', description: 'Projects exceeding 80% or 100% budget thresholds' },
  bench: { title: 'Bench (under 50% allocated)', description: 'Team members available for project staffing' },
  overAllocated: { title: 'Over-allocated people', description: 'People scheduled above 100% weekly capacity' },
  upcomingLeave: { title: 'Upcoming leave', description: 'Planned time off across delivery teams' },
  openStaffingRequests: { title: 'Open staffing requests', description: 'Unfilled role and skill requests from Project Managers' },
  myTasksToday: { title: 'My tasks today', description: 'Assigned stories and personal items due soon' },
  myProjects: { title: 'My projects', description: 'Projects where you hold an active role' },
  mentions: { title: 'Mentions', description: 'Recent comments and status notifications mentioning you' },

  // Project widgets
  projectHealth: { title: 'Project health card', description: 'Schedule, scope, and blocker RAG summary' },
  delayPrediction: { title: 'Delay prediction with reasons', description: 'Projected slip days and contributing bottlenecks' },
  sprintBurndown: { title: 'Sprint burndown', description: 'Remaining story points vs ideal burn curve' },
  blockers: { title: 'Blockers', description: 'High-priority impediments stopping sprint progress' },
  aiActionsWaiting: { title: 'AI actions waiting for approval', description: 'Pending agent proposals gated by project permissions' },
  budgetVsActual: { title: 'Budget vs actual (totals)', description: 'Approved spend against project total budget' },
  sprintBoard: { title: 'Sprint board snapshot', description: 'Active sprint distribution across workflow columns' },
  teamWorkload: { title: 'Team workload', description: 'Assigned story points and open items per engineer' },
  standupSummary: { title: "Today's standup summary", description: 'Completed yesterday, planned today, blockers raised' },
  timesheetsToApprove: { title: 'Timesheets to approve', description: 'Team time logs awaiting Lead or PM sign-off' },
  backlogHealth: { title: 'Backlog health', description: 'Stories missing acceptance criteria or sizing' },
  releaseScope: { title: 'Upcoming release scope', description: 'Committed epics and readiness for next release' },
  stakeholderFeedback: { title: 'Stakeholder feedback', description: 'Latest Client requests and deliverable reviews' },
  myFocusToday: { title: 'My focus list for today', description: 'Prioritised stories assigned to you' },
  mySprintTasks: { title: 'My sprint tasks', description: 'Active sprint items with status controls' },
  prsAwaitingReview: { title: 'PRs awaiting review', description: 'Linked pull requests requiring peer review' },
  timeLoggedThisWeek: { title: 'Time logged this week', description: 'Your daily hours against the weekly target' },
  testRunsInProgress: { title: 'Test runs in progress', description: 'Execution pass/fail progress across suites' },
  bugsBySeverity: { title: 'Bugs by severity', description: 'Open defects categorised by Critical, High, Medium, Low' },
  storiesReadyForTesting: { title: 'Stories ready for testing', description: 'Completed development items queued for QA verification' },
  projectOverview: { title: 'Project overview', description: 'Scope summary, delivery leads, and timeline health' },
  milestones: { title: 'Milestones', description: 'Upcoming key delivery gates and sign-off status' },
  latestStatusReport: { title: 'Latest status report', description: 'Most recently published stakeholder update' },
};
