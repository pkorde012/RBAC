import { EDGE_CASE_MESSAGES } from '@/constants';
import { formatTeamHealthAggregate } from '@/permissions/fieldGuards';
import { isExpired, toClientPortalStatus } from '@/utils';

/**
 * Backend response serializers enforcing §5.6 field-level visibility & §5.7 client/guest rules
 * BEFORE returning JSON over HTTP. Stripped keys are omitted from the wire payload so Network
 * tab inspections confirm zero leakage.
 */

export function serializeUserForViewer(targetUser, viewerPermissions, viewer, viewerProjectIdsManaged = []) {
  const canSeeCostRate = Boolean(viewerPermissions['rates.view']) && ['owner', 'finance'].includes(viewer.orgRole);
  const canSeeBillingRate =
    Boolean(viewerPermissions['rates.view']) &&
    (['owner', 'finance'].includes(viewer.orgRole) || viewerProjectIdsManaged.length > 0);
  const canSeeCompDetails = ['owner', 'finance', 'resource'].includes(viewer.orgRole);
  const canSeeLeaveReason = targetUser.id === viewer.id || viewer.orgRole === 'resource';

  const serialized = {
    id: targetUser.id,
    name: targetUser.name,
    email: targetUser.email,
    orgRole: targetUser.orgRole,
    status: targetUser.status,
    lastActiveAt: targetUser.lastActiveAt,
    skills: targetUser.skills || [],
    allocationPct: targetUser.allocationPct ?? null,
    clientFacing: Boolean(targetUser.clientFacing),
    expiresAt: targetUser.expiresAt || null,
    inviteExpiresAt: targetUser.inviteExpiresAt || null,
  };

  if (canSeeCostRate && targetUser.costRate !== undefined) {
    serialized.costRate = targetUser.costRate;
  }
  if (canSeeBillingRate && targetUser.billingRate !== undefined) {
    serialized.billingRate = targetUser.billingRate;
  }
  if (canSeeCompDetails) {
    if (targetUser.salary !== undefined) serialized.salary = targetUser.salary;
    if (targetUser.grade !== undefined) serialized.grade = targetUser.grade;
    if (targetUser.costCentre !== undefined) serialized.costCentre = targetUser.costCentre;
  }
  if (targetUser.leaveReason) {
    serialized.leaveReason = canSeeLeaveReason
      ? targetUser.leaveReason
      : EDGE_CASE_MESSAGES.FIELD_LEAVE_UNAVAILABLE;
  } else {
    serialized.leaveReason = null;
  }

  return serialized;
}

export function serializeStoryForViewer(story, viewerPermissions, viewer, projectMembers = []) {
  // §5.6: Private personal tasks are invisible to everyone else including Owner/Admin/PM/AI
  if (story.isPrivate && story.createdBy !== viewer.id) {
    return null;
  }

  const isClient = viewer.orgRole === 'client';
  const isGuest = viewer.orgRole === 'guest';

  if (isClient && !story.clientVisible) {
    return null;
  }
  if (isGuest && !story.sharedWithGuestIds?.includes(viewer.id)) {
    return null;
  }

  const canSeeInternalComments = Boolean(viewerPermissions['comment.internal.view']) && !isClient && !isGuest;
  const canSeeBreakdown =
    viewer.orgRole === 'pmo' ||
    viewer.orgRole === 'finance' ||
    viewer.orgRole === 'resource' ||
    viewer.orgRole === 'owner' ||
    viewerPermissions['time.approve'] ||
    story.assigneeIds?.includes(viewer.id);

  // Client-facing names filter (§5.7)
  const mapAssigneeDisplay = () => {
    if (!isClient) return story.assigneeIds;
    return story.assigneeIds.filter((uid) => {
      const m = projectMembers.find((pm) => pm.projectId === story.projectId && pm.userId === uid);
      return m?.clientFacing;
    });
  };

  const base = {
    id: story.id,
    projectId: story.projectId,
    code: story.code,
    epic: story.epic,
    title: story.title,
    description: story.description,
    acceptanceCriteria: isClient ? undefined : story.acceptanceCriteria,
    status: isClient ? toClientPortalStatus(story.status) : story.status,
    internalStatus: isClient ? undefined : story.status,
    priority: story.priority,
    points: isClient ? undefined : story.points,
    sprint: isClient ? undefined : story.sprint,
    createdBy: story.createdBy,
    assigneeIds: mapAssigneeDisplay(),
    clientVisible: story.clientVisible,
    isPrivate: story.isPrivate,
    ownerInactive: story.ownerInactive,
    clientComments: story.clientComments || [],
  };

  if (!isClient && !isGuest) {
    base.hoursTotal = story.hoursTotal;
    if (canSeeBreakdown) {
      base.hoursBreakdown = story.hoursBreakdown || [];
    }
  } else if (isGuest) {
    base.hoursBreakdown = (story.hoursBreakdown || []).filter((h) => h.userId === viewer.id);
    base.hoursTotal = base.hoursBreakdown.reduce((sum, h) => sum + h.hours, 0);
  }

  if (canSeeInternalComments) {
    base.internalComments = story.internalComments || [];
  }

  // Strip undefined properties so wire JSON contains zero restricted keys
  return JSON.parse(JSON.stringify(base));
}

export function serializeProjectForViewer(project, viewerPermissions, viewer, projectMembers = []) {
  const isClient = viewer.orgRole === 'client';
  const isGuest = viewer.orgRole === 'guest';
  const canSeeBudget =
    Boolean(viewerPermissions['budget.view.project']) ||
    Boolean(viewerPermissions['budget.edit']) ||
    ['owner', 'finance', 'pmo'].includes(viewer.orgRole);

  const membersInProj = projectMembers.filter((m) => m.projectId === project.id);
  const hasZeroPm = !membersInProj.some((m) => m.projectRole === 'pm');

  const base = {
    id: project.id,
    code: project.code,
    name: project.name,
    portfolio: project.portfolio,
    methodology: project.methodology,
    rag: project.rag,
    startDate: project.startDate,
    targetDate: project.targetDate,
    status: project.status,
    portalBranding: project.portalBranding,
    clientForecastVisible: project.clientForecastVisible,
    hasZeroPm: !isClient && !isGuest ? hasZeroPm : false,
  };

  if (!isClient || project.clientForecastVisible) {
    base.slipDays = project.slipDays;
    base.slipReason = project.slipReason;
  }

  if (canSeeBudget && !isClient && !isGuest) {
    base.budgetTotal = project.budgetTotal;
    base.budgetSpent = project.budgetSpent;
    base.budgetForecast = project.budgetForecast;
  }

  if (!isClient && !isGuest) {
    base.aiAutonomy = project.aiAutonomy;
  }

  return base;
}

export function serializeNotificationForViewer(notification, viewer) {
  const isClientOrGuest = viewer.orgRole === 'client' || viewer.orgRole === 'guest';
  if (isClientOrGuest) {
    if (notification.audience === 'internal') return null;
    // R14: client notification never contains internal comments/metrics
    return {
      id: notification.id,
      projectId: notification.projectId,
      title: notification.title,
      summary: notification.clientSafeSummary,
      createdAt: notification.createdAt,
    };
  }
  return {
    id: notification.id,
    projectId: notification.projectId,
    title: notification.title,
    summary: notification.internalDetail || notification.clientSafeSummary,
    createdAt: notification.createdAt,
  };
}

export function serializeTimeLogForViewer(log, viewerPermissions, viewer, users = []) {
  const userObj = users.find((u) => u.id === log.userId);
  let displayUserName = log.userName;
  if (userObj?.orgRole === 'guest' && isExpired(userObj.expiresAt)) {
    displayUserName = `${userObj.name.replace(' (Guest)', '')} ${EDGE_CASE_MESSAGES.GUEST_EXPIRED_SUFFIX}`;
  }

  if (viewer.orgRole === 'client') return null;
  if (viewerPermissions['time.view.project'] === 'own' || viewerPermissions['timesheets.view.all'] === 'own') {
    if (log.userId !== viewer.id) return null;
  }

  return {
    ...log,
    userName: displayUserName,
  };
}

export function serializeTeamHealth(projectId, teamHealthMap) {
  return formatTeamHealthAggregate(teamHealthMap[projectId]);
}
