import { API_BASE_URL } from '@/constants';

let unauthorizedHandler = null;

/**
 * Registers a callback invoked whenever an authenticated call fails with 401/403 (R03 deactivation).
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Fetch wrapper configured with JSON defaults, session headers, and R03 401/403 handling.
 */
export async function apiClient(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const { headers, body, skipAuthRedirect = false, ...restOptions } = options;

  const activeUserId = window.localStorage.getItem('planiq_active_user_id');

  const response = await fetch(url, {
    ...restOptions,
    body: body && typeof body !== 'string' ? JSON.stringify(body) : body,
    headers: {
      'Content-Type': 'application/json',
      ...(activeUserId ? { 'X-PlanIQ-User-Id': activeUserId } : {}),
      ...headers,
    },
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    if ((response.status === 401 || response.status === 403) && !skipAuthRedirect && unauthorizedHandler) {
      unauthorizedHandler(response.status, payload);
    }
    const message =
      (payload && typeof payload === 'object' && payload.message) ||
      (typeof payload === 'string' && payload) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}
