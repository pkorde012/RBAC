import { apiClient } from './apiClient';

export function fetchProjects({ search = '' } = {}) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return apiClient(`/projects${qs}`);
}

export function createProject(payload) {
  return apiClient('/projects', { method: 'POST', body: payload });
}

export function fetchProjectDetail(projectId) {
  return apiClient(`/projects/${projectId}`);
}

export function updateProjectSettings(projectId, payload) {
  return apiClient(`/projects/${projectId}/settings`, { method: 'PATCH', body: payload });
}

export function fetchProjectMembers(projectId) {
  return apiClient(`/projects/${projectId}/members`);
}

export function updateProjectMemberRole(projectId, userId, payload) {
  return apiClient(`/projects/${projectId}/members/${userId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function saveProjectMembersBulk(projectId, membersPayload) {
  return apiClient(`/projects/${projectId}/members`, {
    method: 'PUT',
    body: membersPayload,
  });
}

export function inviteProjectMember(projectId, payload) {
  return apiClient(`/projects/${projectId}/invites`, {
    method: 'POST',
    body: payload,
  });
}

export function removeProjectMember(projectId, userId) {
  return apiClient(`/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
  });
}

export function fetchProjectWork(projectId) {
  return apiClient(`/projects/${projectId}/work`);
}

export function createProjectStory(projectId, payload) {
  return apiClient(`/projects/${projectId}/stories`, {
    method: 'POST',
    body: payload,
  });
}

export function updateProjectStory(projectId, storyId, payload) {
  return apiClient(`/projects/${projectId}/stories/${storyId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteProjectStory(projectId, storyId) {
  return apiClient(`/projects/${projectId}/stories/${storyId}`, {
    method: 'DELETE',
  });
}

export function addStoryComment(projectId, storyId, payload) {
  return apiClient(`/projects/${projectId}/stories/${storyId}/comments`, {
    method: 'POST',
    body: payload,
  });
}

export function submitClientRequest(projectId, payload) {
  return apiClient(`/portal/${projectId}/requests`, {
    method: 'POST',
    body: payload,
  });
}

export function acceptClientRequest(projectId, requestId) {
  return apiClient(`/projects/${projectId}/client-requests/${requestId}/accept`, {
    method: 'POST',
  });
}

export function decideClientDeliverable(projectId, deliverableId, decision, comment) {
  return apiClient(`/portal/${projectId}/deliverables/${deliverableId}/decision`, {
    method: 'POST',
    body: { decision, comment },
  });
}

export function decideAiAction(projectId, actionId, decision) {
  return apiClient(`/projects/${projectId}/ai-actions/${actionId}/${decision}`, {
    method: 'POST',
  });
}

export function updateProjectAiAutonomy(projectId, payload) {
  return apiClient(`/projects/${projectId}/ai-autonomy`, {
    method: 'PATCH',
    body: payload,
  });
}

export function fetchOrgModuleData(moduleName, query = '') {
  const qs = query ? `?search=${encodeURIComponent(query)}` : '';
  return apiClient(`/modules/${moduleName}${qs}`);
}

export function fetchNotifications() {
  return apiClient('/notifications');
}

export function globalServerSearch(query) {
  return apiClient(`/search?q=${encodeURIComponent(query)}`);
}

export function simulateEdgeCaseEvent(action, payload = {}) {
  return apiClient('/demo/simulate', { method: 'POST', body: { action, ...payload } });
}
