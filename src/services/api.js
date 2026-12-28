import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getSessionId() {
  let sid = localStorage.getItem('sln_session_id');
  if (!sid) {
    sid = `sln-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('sln_session_id', sid);
  }
  return sid;
}

export const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  config.headers['X-Session-Id'] = getSessionId();
  const token = localStorage.getItem('sln_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const adminApi = axios.create({
  baseURL: `${API_BASE}/admin`,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('sln_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/login')) {
      localStorage.removeItem('sln_admin_token');
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export function formatPrice(amount, currency = 'AED') {
  const num = Number(amount || 0);
  return `${currency} ${num.toLocaleString('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
