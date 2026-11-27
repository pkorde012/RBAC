import { apiClient } from './apiClient';

export function fetchDemoPersonas() {
  return apiClient('/auth/demo-personas', { skipAuthRedirect: true });
}

export function loginWithCredentials({ email, password }) {
  return apiClient('/auth/login', {
    method: 'POST',
    body: { email, password },
    skipAuthRedirect: true,
  });
}

export function loginAsPersona(userId) {
  return apiClient('/auth/demo-switch', {
    method: 'POST',
    body: { userId },
    skipAuthRedirect: true,
  });
}

export function validateInviteToken(token) {
  return apiClient(`/invites/${encodeURIComponent(token)}`, { skipAuthRedirect: true });
}

export function acceptInviteToken(token, payload) {
  return apiClient(`/invites/${encodeURIComponent(token)}/accept`, {
    method: 'POST',
    body: payload,
    skipAuthRedirect: true,
  });
}

export function fetchSessionProfile() {
  return apiClient('/auth/me');
}

export function logoutSession() {
  return apiClient('/auth/logout', { method: 'POST', skipAuthRedirect: true }).catch(() => null);
}
