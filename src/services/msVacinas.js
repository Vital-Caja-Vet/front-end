import axios from 'axios';
import { MS_VACINAS_URL, MS_VACINAS_AUTH_HEADER, MS_VACINAS_AUTH_SCHEME } from './config';

const api = axios.create({ baseURL: MS_VACINAS_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    const headerName = MS_VACINAS_AUTH_HEADER || 'Authorization';
    const scheme = (MS_VACINAS_AUTH_SCHEME || 'Bearer').trim();
    const tokenHasScheme = /^\s*(bearer|token)\s+/i.test(token);
    const headerValue = tokenHasScheme ? token : (scheme.toLowerCase() === 'raw' ? token : `${scheme} ${token}`);
    config.headers[headerName] = headerValue;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (e) => Promise.reject(e)
);

export const VacinasService = {
  async listar(params = {}) { const { data } = await api.get('/vacinas', { params }); return data; },
  async criar(payload) { const { data } = await api.post('/vacinas', payload); return data; },
  async buscarId(id) { const { data } = await api.get(`/vacinas/${id}`); return data; },
  async atualizar(id, payload) { const { data } = await api.put(`/vacinas/${id}`, payload); return data; },
  async inativar(id) { const { data } = await api.delete(`/vacinas/${id}`); return data; },
  async dashboard() { const { data } = await api.get('/vacinas/alertas/dashboard'); return data; },

  async listarAplicacoes(params = {}) { const { data } = await api.get('/aplicacoes', { params }); return data; },
  async criarAplicacao(payload) { const { data } = await api.post('/aplicacoes', payload); return data; },
  async buscarAplicacao(id) { const { data } = await api.get(`/aplicacoes/${id}`); return data; },
  async historicoPorAnimal(animal_id) { const { data } = await api.get(`/aplicacoes/animal/${encodeURIComponent(animal_id)}`); return data; },

  async health() { const { data } = await api.get('/health'); return data; }
};

export default VacinasService;
