import { apiClient } from './apiClient';

export function fetchDashboardLayout({ context = 'org', projectId = null } = {}) {
  const params = new URLSearchParams({ context });
  if (projectId) params.set('projectId', projectId);
  return apiClient(`/me/dashboard-layout?${params.toString()}`);
}

export function saveDashboardLayout(payload) {
  return apiClient('/me/dashboard-layout', {
    method: 'PUT',
    body: payload,
  });
}

export function fetchDashboardWidgetsData({ context = 'org', projectId = null } = {}) {
  const params = new URLSearchParams({ context });
  if (projectId) params.set('projectId', projectId);
  return apiClient(`/dashboard/widgets?${params.toString()}`);
}
