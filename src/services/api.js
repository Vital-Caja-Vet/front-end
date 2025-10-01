import axios from 'axios';

const RAW_AUTH_BASE = import.meta.env.VITE_AUTH_API_URL || '';
const AUTH_BASE = RAW_AUTH_BASE ? String(RAW_AUTH_BASE).replace(/\/$/, '') : '';
const DEV_PROXY_BASE = '/auth-api';

if (!AUTH_BASE) {
  console.error('[ENV] Variável obrigatória ausente: VITE_AUTH_API_URL');
}

const isDev = !!import.meta.env.DEV;
const hasViteEnv = !!import.meta.env.VITE_AUTH_API_URL;
const baseURL = isDev && hasViteEnv ? DEV_PROXY_BASE : AUTH_BASE;
if (isDev) {
  console.info('[AUTH_BASE]', AUTH_BASE || '(empty)');
  console.info('[AUTH_API baseURL used]', baseURL || '(empty)');
}

const api = axios.create({ baseURL, timeout: 15000 });

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      try { localStorage.removeItem('token'); } catch (error) {
        console.error('Erro ao remover token do localStorage:', error);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
