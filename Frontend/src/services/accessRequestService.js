import { apiClient } from './apiClient';

export function createAccessRequest(projectId, reason = '') {
  return apiClient(`/projects/${projectId}/access-requests`, {
    method: 'POST',
    body: { reason },
  });
}

export function fetchAccessRequests({ projectId = '', status = 'pending' } = {}) {
  const params = new URLSearchParams();
  if (projectId) params.set('projectId', projectId);
  if (status) params.set('status', status);
  const qs = params.toString();
  return apiClient(`/access-requests${qs ? `?${qs}` : ''}`);
}

export function approveAccessRequest(requestId, role) {
  return apiClient(`/access-requests/${requestId}/approve`, {
    method: 'POST',
    body: { role },
  });
}

export function rejectAccessRequest(requestId, reason = '') {
  return apiClient(`/access-requests/${requestId}/reject`, {
    method: 'POST',
    body: { reason },
  });
}
