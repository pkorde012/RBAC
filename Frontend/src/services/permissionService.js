import { apiClient } from './apiClient';

export function fetchMyPermissions({ projectId = null, previewRoleId = null } = {}) {
  const params = new URLSearchParams();
  if (projectId) params.set('projectId', projectId);
  if (previewRoleId) params.set('previewRole', previewRoleId);
  const qs = params.toString();
  return apiClient(`/me/permissions${qs ? `?${qs}` : ''}`);
}

export function fetchMyAccess() {
  return apiClient('/me/access');
}
