// Central axios client. Auth is a httpOnly cookie set by the API, so we never
// store or attach tokens in JS (that would expose them to XSS).
import axios from 'axios';

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

/** Turns a stored path like /upload/file.jpg into a full backend URL. */
export const getImageUrl = (path) => {
  if (!path || path.endsWith('undefined')) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL.replace(/\/api$/, '')}${path}`;
};

// Fired when an authenticated request comes back 401, so AuthContext can clear stale state.
export const AUTH_EVENT = 'auth:unauthorized';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const SILENT_401 = ['/user/login', '/user/register', '/user/me'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!SILENT_401.some((path) => url.includes(path))) {
        window.dispatchEvent(new Event(AUTH_EVENT));
      }
    }
    return Promise.reject(error);
  }
);

/** Human-readable message from an axios error. */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Please check that the API is running.';
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  return error?.response?.data?.message || error?.message || fallback;
};

export default api;
