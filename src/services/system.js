import axios from 'axios';
import {
  MS_AGENDAMENTO_URL,
  MS_AGENDAMENTO_AUTH_HEADER,
  MS_AGENDAMENTO_AUTH_SCHEME,
  MS_PRONTUARIO_URL,
  MS_PRONTUARIO_AUTH_HEADER,
  MS_PRONTUARIO_AUTH_SCHEME,
  MS_VACINAS_URL,
  MS_VACINAS_AUTH_HEADER,
  MS_VACINAS_AUTH_SCHEME,
} from './config';
import { AgendamentoService } from './msAgendamento';
import { ProntuarioService } from './msProntuario';
import { VacinasService } from './msVacinas';

const SERVICES = [
  {
    name: 'Agendamento',
    baseUrl: MS_AGENDAMENTO_URL,
    header: MS_AGENDAMENTO_AUTH_HEADER,
    scheme: MS_AGENDAMENTO_AUTH_SCHEME,
  },
  {
    name: 'Prontuario',
    baseUrl: MS_PRONTUARIO_URL,
    header: MS_PRONTUARIO_AUTH_HEADER,
    scheme: MS_PRONTUARIO_AUTH_SCHEME,
  },
  {
    name: 'Vacinas',
    baseUrl: MS_VACINAS_URL,
    header: MS_VACINAS_AUTH_HEADER,
    scheme: MS_VACINAS_AUTH_SCHEME,
  },
];

const resolveAuthHeader = (token, scheme, headerName) => {
  if (!token) return null;
  const header = headerName || 'Authorization';
  const normalizedScheme = (scheme || 'Bearer').trim();
  const tokenHasScheme = /^\s*(bearer|token)\s+/i.test(token);
  const value = tokenHasScheme
    ? token
    : normalizedScheme.toLowerCase() === 'raw'
      ? token
      : `${normalizedScheme} ${token}`;
  return { header, value };
};

const callResetEndpoint = async ({ name, baseUrl, header, scheme }, token, notify, adminPassword) => {
  if (!baseUrl) {
    const message = `${name}: URL não configurada.`;
    notify?.({ type: 'error', message });
    return { name, ok: false, message };
  }

  const headers = {};
  if (adminPassword) headers['X-Admin-Password'] = adminPassword;
  
  const auth = resolveAuthHeader(token, scheme, header);
  if (auth) headers[auth.header] = auth.value;

  const url = `${baseUrl.replace(/\/$/, '')}/admin/reset`;
  notify?.({ type: 'info', message: `Resetando ${name}...` });

  try {
    await axios.post(url, null, { headers, timeout: 60000 });
    notify?.({ type: 'success', message: `${name} resetado.` });
    return { name, ok: true };
  } catch (error) {
    const details = error?.response?.data?.message || error?.message || 'Falha desconhecida';
    notify?.({ type: 'error', message: `${name} falhou: ${details}` });
    return { name, ok: false, message: details };
  }
};

const nukeAgendamento = async (notify) => {
  let ok = true;
  try {
    const consultas = await AgendamentoService.listarTodas().catch(() => []);
    if (Array.isArray(consultas)) {
      for (const c of consultas) {
        try {
          await AgendamentoService.cancelar(c.id);
          notify?.({ type: 'info', message: `Agendamento: consulta #${c.id} cancelada` });
        } catch (error) { 
          console.error('Erro ao cancelar consulta:', error);
          ok = false; 
        }
      }
    }
  } catch (error) { 
    console.error('Erro ao listar consultas:', error);
    ok = false; 
  }

  try {
    const veterinarios = await AgendamentoService.veterinarios().catch(() => []);
    if (Array.isArray(veterinarios)) {
      for (const v of veterinarios) {
        try {
          await AgendamentoService.deletarVeterinario(v.id);
          notify?.({ type: 'info', message: `Agendamento: veterinário #${v.id} excluído` });
        } catch (error) { 
          console.error('Erro ao deletar veterinário:', error);
          ok = false; 
        }
      }
    }
  } catch (error) { 
    console.error('Erro ao listar veterinários:', error);
    ok = false; 
  }

  return ok;
};

const nukeProntuario = async (notify) => {
  let ok = true;
  try {
    const animais = await ProntuarioService.listAnimais().catch(() => []);
    if (Array.isArray(animais)) {
      for (const a of animais) {
        try {
          await ProntuarioService.deleteOrInactivateAnimal(a.id);
          notify?.({ type: 'info', message: `Prontuário: animal #${a.id} excluído/inativado` });
        } catch (error) { 
          console.error('Erro ao deletar animal:', error);
          ok = false; 
        }
      }
    }
  } catch (error) { 
    console.error('Erro ao listar animais:', error);
    ok = false; 
  }
  return ok;
};

const nukeVacinas = async (token, notify) => {
  let ok = true;
  try {
    const vacinas = await VacinasService.listar().catch(() => []);
    if (Array.isArray(vacinas)) {
      for (const v of vacinas) {
        try {
          await VacinasService.inativar(v.id);
          notify?.({ type: 'info', message: `Vacinas: vacina #${v.id} excluída` });
        } catch (error) { 
          console.error('Erro ao inativar vacina:', error);
          ok = false; 
        }
      }
    }
  } catch (error) { 
    console.error('Erro ao listar vacinas:', error);
    ok = false; 
  }

  try {
    const aplics = await VacinasService.listarAplicacoes().catch(() => []);
    if (Array.isArray(aplics)) {
      const auth = resolveAuthHeader(token, MS_VACINAS_AUTH_SCHEME, MS_VACINAS_AUTH_HEADER);
      const headers = auth ? { [auth.header]: auth.value } : {};
      for (const ap of aplics) {
        try {
          await axios.delete(`${MS_VACINAS_URL.replace(/\/$/, '')}/aplicacoes/${ap.id}`, { headers });
          notify?.({ type: 'info', message: `Vacinas: aplicação #${ap.id} excluída` });
        } catch (error) { 
          console.error('Erro ao excluir aplicação:', error);
          ok = false; 
        }
      }
    }
  } catch (error) { 
    console.error('Erro ao listar aplicações:', error);
    ok = false; 
  }

  return ok;
};

export const SystemService = {
  async resetAll(notify, adminPassword) {
    const results = [];
    let token = null;
    try {
      token = localStorage.getItem('token');
    } catch (error) {
      console.error('Erro ao recuperar token:', error);
      token = null;
    }

    for (const service of SERVICES) {
      const result = await callResetEndpoint(service, token, notify, adminPassword);
      results.push(result);
    }

    return results;
  },

  async nukeAll(notify) {
    let token = null;
    try { 
      token = localStorage.getItem('token'); 
    } catch (error) { 
      console.error('Erro ao recuperar token:', error);
      token = null; 
    }

    notify?.({ type: 'info', message: 'Limpando Agendamento (fallback)...' });
    const okAg = await nukeAgendamento(notify);

    notify?.({ type: 'info', message: 'Limpando Prontuário (fallback)...' });
    const okPr = await nukeProntuario(notify);

    notify?.({ type: 'info', message: 'Limpando Vacinas (fallback)...' });
    const okVa = await nukeVacinas(token, notify);

    return [
      { name: 'Agendamento', ok: okAg },
      { name: 'Prontuário', ok: okPr },
      { name: 'Vacinas', ok: okVa },
    ];
  },
};

export default SystemService;