export const APP_NAME = import.meta.env.VITE_APP_NAME || 'PLAN IQ';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';
export const PERMISSION_POLL_INTERVAL_MS = 45_000;
