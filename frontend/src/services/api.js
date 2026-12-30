import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const IS_GITHUB_PAGES_NO_API =
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('github.io') &&
  !import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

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
    return 'Backend API is not connected. GitHub Pages hosts static frontend files only — deploy the backend (e.g., Render) and set repository variable VITE_API_URL.';
  }
  return err?.response?.data?.message || err?.message || fallback;
};

export const getAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  if (import.meta.env.VITE_API_URL && path.startsWith('/')) {
    try {
      const origin = new URL(import.meta.env.VITE_API_URL).origin;
      return `${origin}${path}`;
    } catch {
      return path;
    }
  }
  return path;
};

export default api;
