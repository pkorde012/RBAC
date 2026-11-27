import { apiClient } from './apiClient';

export function logAuditorPageView(path, label) {
  return apiClient('/audit/page-view', {
    method: 'POST',
    body: { path, label, viewedAt: new Date().toISOString() },
  }).catch(() => null);
}

export function fetchAuditLogs({ search = '', actor = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (actor) params.set('actor', actor);
  const qs = params.toString();
  return apiClient(`/audit/logs${qs ? `?${qs}` : ''}`);
}
