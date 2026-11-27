import { apiClient } from './apiClient';

export function fetchRoles({ grantable = false } = {}) {
  return apiClient(`/org/roles${grantable ? '?grantable=true' : ''}`);
}

export function createCustomRole(payload) {
  return apiClient('/org/roles', {
    method: 'POST',
    body: payload,
  });
}

export function updateCustomRole(roleId, payload) {
  return apiClient(`/org/roles/${roleId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteCustomRole(roleId, replacementRoleId) {
  return apiClient(`/org/roles/${roleId}`, {
    method: 'DELETE',
    body: { replacementRoleId },
  });
}
