import axios from 'axios';
import { MS_PRONTUARIO_URL, MS_PRONTUARIO_AUTH_HEADER, MS_PRONTUARIO_AUTH_SCHEME, MS_PRONTUARIO_ANIMAIS_LIST_PARAMS } from './config';

const api = axios.create({ baseURL: MS_PRONTUARIO_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    const headerName = MS_PRONTUARIO_AUTH_HEADER || 'Authorization';
    const scheme = (MS_PRONTUARIO_AUTH_SCHEME || 'Bearer').trim();
    const tokenHasScheme = /^\s*(bearer|token)\s+/i.test(token);
    const headerValue = tokenHasScheme ? token : (scheme.toLowerCase() === 'raw' ? token : `${scheme} ${token}`);
    config.headers[headerName] = headerValue;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    return Promise.reject(e);
  }
);

export const ProntuarioService = {
  async listAnimais() {
    const extra = (MS_PRONTUARIO_ANIMAIS_LIST_PARAMS || '').trim();
    const suffix = extra ? (extra.startsWith('?') ? extra : `?${extra}`) : '';
    const path = `/animais/${suffix}`;
    const { data } = await api.get(path);
    return data;
  },
  async getAnimal(id) {
    const { data } = await api.get(`/animais/${id}`);
    return data;
  },
  async createAnimal(payload) {
    const { data } = await api.post('/animais/', payload);
    return data;
  },
  async updateAnimal(id, payload) {
    const { data } = await api.put(`/animais/${id}`, payload);
    return data;
  },
  async deleteOrInactivateAnimal(id) {
    const { data } = await api.delete(`/animais/${id}`);
    return data;
  },
  async historicoAnimal(id) {
    const { data } = await api.get(`/animais/${id}/historico`);
    return data;
  },

  async registrarConsulta(payload) {
    const { data } = await api.post('/consultas/', payload);
    return data;
  },
  async getConsulta(id) {
    const { data } = await api.get(`/consultas/${id}`);
    return data;
  },
  async consultasRecentes() {
    const { data } = await api.get('/consultas/recentes');
    return data;
  },
  async health() {
    const { data } = await api.get('/health');
    return data;
  }
};

export default ProntuarioService;
