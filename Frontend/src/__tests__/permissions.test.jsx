import { describe, expect, it } from 'vitest';
import {
  evaluatePermission,
  filterSharedTasks,
  formatBudget,
  formatHours,
  formatLeaveReason,
  formatRate,
  formatTeamHealthAggregate,
} from '@/permissions';

const mockUser = { id: 'u-contrib', orgRole: 'member' };

describe('Layer 1: evaluatePermission (can)', () => {
  it('allows scope "all" and "project" unconditionally', () => {
    const perms = { 'portfolio.view': 'all', 'story.view': 'project' };
    expect(evaluatePermission(perms, mockUser, 'portfolio.view')).toBe(true);
    expect(evaluatePermission(perms, mockUser, 'story.view')).toBe(true);
  });

  it('enforces scope "own" against resource createdBy and assigneeIds', () => {
    const perms = { 'story.edit': 'own' };
    expect(
      evaluatePermission(perms, mockUser, 'story.edit', { createdBy: 'u-contrib', assigneeIds: [] })
    ).toBe(true);
    expect(
      evaluatePermission(perms, mockUser, 'story.edit', { createdBy: 'u-po', assigneeIds: ['u-contrib'] })
    ).toBe(true);
    expect(
      evaluatePermission(perms, mockUser, 'story.edit', { createdBy: 'u-po', assigneeIds: ['u-qa'] })
    ).toBe(false);
    expect(evaluatePermission(perms, mockUser, 'story.edit')).toBe(false);
  });

  it('enforces scope "clientVisible"', () => {
    const perms = { 'deliverable.approve': 'clientVisible' };
    expect(
      evaluatePermission(perms, mockUser, 'deliverable.approve', { clientVisible: true })
    ).toBe(true);
    expect(
      evaluatePermission(perms, mockUser, 'deliverable.approve', { clientVisible: false })
    ).toBe(false);
  });

  it('denies by default when key is absent or scope is "none"', () => {
    const perms = { 'org.delete': 'none' };
    expect(evaluatePermission(perms, mockUser, 'org.delete')).toBe(false);
    expect(evaluatePermission(perms, mockUser, 'billing.manage')).toBe(false);
  });

  it('allows explicit null permission routes', () => {
    expect(evaluatePermission({}, mockUser, null)).toBe(true);
  });
});

describe('§5.6 fieldGuards defense-in-depth', () => {
  it('returns null instead of $0 or dash for missing rates and budgets', () => {
    expect(formatRate(undefined)).toBeNull();
    expect(formatRate(null)).toBeNull();
    expect(formatBudget(undefined)).toBeNull();
    expect(formatRate(2500)).toContain('2,500');
  });

  it('falls back strictly to hoursTotal when per-person breakdown is stripped', () => {
    expect(formatHours(undefined, 18.5)).toEqual({ totalLabel: '18.5h', breakdown: null });
    expect(formatHours([], 12)).toEqual({ totalLabel: '12.0h', breakdown: null });
  });

  it('renders exact copy Unavailable when leaveReason is null or hidden', () => {
    expect(formatLeaveReason(null)).toBe('Unavailable');
    expect(formatLeaveReason('')).toBe('Unavailable');
    expect(formatLeaveReason('Unavailable')).toBe('Unavailable');
    expect(formatLeaveReason('Dental appointment')).toBe('Dental appointment');
  });

  it('returns backend suppression string when team health group < 5 people', () => {
    expect(
      formatTeamHealthAggregate({ suppressed: true, message: 'Not enough people to show safely' })
    ).toEqual({
      suppressed: true,
      message: 'Not enough people to show safely',
    });
  });

  it('filters out private tasks belonging to other users', () => {
    const tasks = [
      { id: '1', isPrivate: false, createdBy: 'u-other' },
      { id: '2', isPrivate: true, createdBy: 'u-contrib' },
      { id: '3', isPrivate: true, createdBy: 'u-other' },
    ];
    expect(filterSharedTasks(tasks, 'u-contrib').map((t) => t.id)).toEqual(['1', '2']);
  });
});
