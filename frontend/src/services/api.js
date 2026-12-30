import axios from 'axios';

const normalizeApiBase = (raw) => {
  if (!raw) return '';
  const trimmed = String(raw).trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

// Support ?api=https://your-backend.onrender.com share links and persist once in localStorage
if (typeof window !== 'undefined') {
  try {
    const params = new URLSearchParams(window.location.search);
    const paramApi = params.get('api');
    if (paramApi && paramApi.startsWith('http')) {
      const normalized = normalizeApiBase(paramApi);
      if (normalized) {
        localStorage.setItem('erp_api_url', normalized);
        localStorage.removeItem('erp_banner_dismissed');
      }
    }
  } catch {
    // ignore URL parse issues
  }
}

const savedOverride = typeof window !== 'undefined' ? localStorage.getItem('erp_api_url') : '';
const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL) || normalizeApiBase(savedOverride) || '/api';

export const IS_GITHUB_PAGES_NO_API =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('github.io') &&
  API_BASE === '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

export function setSavedApiBase(rawUrl) {
  const normalized = normalizeApiBase(rawUrl);
  if (!normalized) return '';
  localStorage.setItem('erp_api_url', normalized);
  api.defaults.baseURL = normalized;
  return normalized;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('erp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/me');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('erp_token');
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!err?.response && IS_GITHUB_PAGES_NO_API) {
    return 'Backend API is not connected yet. Connect your deployed Render/Railway API URL once to enable live login & database features.';
  }
  return err?.response?.data?.message || err?.message || fallback;
};

export const getAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  if (API_BASE.startsWith('http') && path.startsWith('/')) {
    try {
      const origin = new URL(API_BASE).origin;
      return `${origin}${path}`;
    } catch {
      return path;
    }
  }
  return path;
};

export { normalizeApiBase, API_BASE };
export default api;
