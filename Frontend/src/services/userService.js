import { apiClient } from './apiClient';

export function fetchOrgUsers({ role = '', status = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (role) params.set('role', role);
  if (status) params.set('status', status);
  if (search) params.set('search', search);
  const qs = params.toString();
  return apiClient(`/org/users${qs ? `?${qs}` : ''}`);
}

export function updateUserOrgRole(userId, orgRole) {
  return apiClient(`/org/users/${userId}/role`, {
    method: 'PATCH',
    body: { orgRole },
  });
}

export function deactivateOrgUser(userId) {
  return apiClient(`/org/users/${userId}/deactivate`, { method: 'POST' });
}

export function reactivateOrgUser(userId) {
  return apiClient(`/org/users/${userId}/reactivate`, { method: 'POST' });
}

export function resendUserInvite(userId) {
  return apiClient(`/org/users/${userId}/resend-invite`, { method: 'POST' });
}

export function sendOrgInvites(payload) {
  return apiClient('/org/invites', {
    method: 'POST',
    body: payload,
  });
}

export function fetchOrgSettings() {
  return apiClient('/org/settings');
}

export function updateOrgSettings(payload) {
  return apiClient('/org/settings', {
    method: 'PATCH',
    body: payload,
  });
}
