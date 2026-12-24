import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // expired / invalid session -> force logout
    if (err.response?.status === 401 && localStorage.getItem('cms_token')) {
      localStorage.removeItem('cms_token');
      localStorage.removeItem('cms_admin');
      window.dispatchEvent(new Event('cms:logout'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) =>
  e.response?.data?.message || (e.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running?' : e.message) || 'Something went wrong';

const unwrap = (r) => r.data.data;

const crud = (path) => ({
  list: (params) => api.get(path, { params }).then(unwrap),
  get: (id) => api.get(`${path}/${id}`).then(unwrap),
  create: (data) => api.post(path, data).then(unwrap),
  update: (id, data) => api.put(`${path}/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`${path}/${id}`).then((r) => r.data),
});

export const studentsApi = crud('/students');
export const coursesApi = crud('/courses');
export const departmentsApi = crud('/departments');
export const facultyApi = crud('/faculty');
export const announcementsApi = crud('/announcements');

export const authApi = {
  login: (data) => api.post('/auth/login', data).then(unwrap),
  register: (data) => api.post('/auth/register', data).then(unwrap),
  changePassword: (data) => api.put('/auth/password', data).then((r) => r.data),
  admins: () => api.get('/auth/admins').then(unwrap),
  removeAdmin: (id) => api.delete(`/auth/admins/${id}`).then((r) => r.data),
};

const clean = (params = {}) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export const attendanceApi = {
  save: (data) => api.post('/attendance', data).then((r) => r.data),
  session: (params) => api.get('/attendance/session', { params: clean(params) }).then(unwrap),
  list: (params) => api.get('/attendance', { params: clean(params) }).then(unwrap),
  report: (params) => api.get('/attendance/report', { params: clean(params) }).then(unwrap),
  remove: (id) => api.delete(`/attendance/${id}`).then((r) => r.data),
};

export const dashboardApi = {
  publicStats: () => api.get('/dashboard/public').then(unwrap),
  stats: () => api.get('/dashboard/stats').then(unwrap),
};

export const contactApi = { send: (data) => api.post('/contact', data).then((r) => r.data) };

export default api;
