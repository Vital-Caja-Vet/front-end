import axios from 'axios';
import { MS_AGENDAMENTO_URL, MS_AGENDAMENTO_AUTH_HEADER, MS_AGENDAMENTO_AUTH_SCHEME } from './config';

const api = axios.create({ baseURL: MS_AGENDAMENTO_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    const headerName = MS_AGENDAMENTO_AUTH_HEADER || 'Authorization';
    const scheme = (MS_AGENDAMENTO_AUTH_SCHEME || 'Bearer').trim();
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

export const AgendamentoService = {
  async listarTodas() { const { data } = await api.get('/consultas'); return data; },
  async listarPorId(id) { const { data } = await api.get(`/consultas/${id}`); return data; },
  async agendar(payload) { const { data } = await api.post('/consultas', payload); return data; },
  async atualizar(id, payload) { const { data } = await api.put(`/consultas/${id}`, payload); return data; },
  async cancelar(id) { const { data } = await api.delete(`/consultas/${id}/cancelar`); return data; },
  async atualizarStatus(id, status) { const { data } = await api.patch(`/consultas/${id}/status`, null, { params: { status } }); return data; },
  async hoje() { const { data } = await api.get('/consultas/hoje'); return data; },
  async futuras() { const { data } = await api.get('/consultas/futuras'); return data; },
  async porVeterinario(veterinarioId) { const { data } = await api.get(`/consultas/veterinario/${veterinarioId}`); return data; },
  async porAnimal(animalId) { const { data } = await api.get(`/consultas/animal/${animalId}`); return data; },
  async porStatus(status) { const { data } = await api.get(`/consultas/status/${status}`); return data; },
  async porTipo(tipo) { const { data } = await api.get(`/consultas/tipo/${tipo}`); return data; },
  async listarPorPeriodo(inicio, fim) { const { data } = await api.get('/consultas/periodo', { params: { inicio, fim } }); return data; },
  async horariosDisponiveis(payload) { const { data } = await api.post('/consultas/horarios-disponiveis', payload); return data; },
  async verificarDisponibilidade(veterinarioId, dataHora) { const { data } = await api.get('/consultas/disponibilidade', { params: { veterinarioId, dataHora } }); return data; },

  async veterinarios() { const { data } = await api.get('/veterinarios'); return data; },
  async veterinarioPorId(id) { const { data } = await api.get(`/veterinarios/${id}`); return data; },
  async veterinariosAtivos() { const { data } = await api.get('/veterinarios/ativos'); return data; },
  async buscarVeterinariosPorNome(nome) { const { data } = await api.get('/veterinarios/buscar', { params: { nome } }); return data; },
  async buscarVeterinariosPorEspecialidade(especialidade) { const { data } = await api.get('/veterinarios/especialidade', { params: { especialidade } }); return data; },
  async buscarVeterinarioPorCpf(cpf) { const { data } = await api.get(`/veterinarios/cpf/${encodeURIComponent(cpf)}`); return data; },
  async criarVeterinario(payload) { const { data } = await api.post('/veterinarios', payload); return data; },
  async atualizarVeterinario(id, payload) { const { data } = await api.put(`/veterinarios/${id}`, payload); return data; },
  async desativarVeterinario(id) { const { data } = await api.patch(`/veterinarios/${id}/desativar`); return data; },
  async deletarVeterinario(id) { await api.delete(`/veterinarios/${id}`); },
  async contarVeterinariosAtivos() { const { data } = await api.get('/veterinarios/estatisticas/contagem'); return data; },
};

export default AgendamentoService;
