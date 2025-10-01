const requireEnv = (key) => {
  const v = import.meta.env[key];
  if (!v) {
    console.error(`[ENV] Variável obrigatória ausente: ${key}`);
    return '';
  }
  return String(v).replace(/\/$/, '');
};

export const MS_PRONTUARIO_URL = requireEnv('VITE_MS_PRONTUARIO_URL');
export const MS_AGENDAMENTO_URL = requireEnv('VITE_MS_AGENDAMENTO_URL');
export const MS_VACINAS_URL = requireEnv('VITE_MS_VACINAS_URL');

const envVal = (v, fb) => (v && String(v).trim().length ? String(v).trim() : fb);

const GLOBAL_MS_AUTH_HEADER = envVal(import.meta.env.VITE_MS_AUTH_HEADER, 'Authorization');
const GLOBAL_MS_AUTH_SCHEME = envVal(import.meta.env.VITE_MS_AUTH_SCHEME, 'Bearer');

export const MS_PRONTUARIO_AUTH_HEADER = envVal(import.meta.env.VITE_MS_PRONTUARIO_AUTH_HEADER, GLOBAL_MS_AUTH_HEADER);
export const MS_PRONTUARIO_AUTH_SCHEME = envVal(import.meta.env.VITE_MS_PRONTUARIO_AUTH_SCHEME, GLOBAL_MS_AUTH_SCHEME);

export const MS_AGENDAMENTO_AUTH_HEADER = envVal(import.meta.env.VITE_MS_AGENDAMENTO_AUTH_HEADER, GLOBAL_MS_AUTH_HEADER);
export const MS_AGENDAMENTO_AUTH_SCHEME = envVal(import.meta.env.VITE_MS_AGENDAMENTO_AUTH_SCHEME, GLOBAL_MS_AUTH_SCHEME);

export const MS_VACINAS_AUTH_HEADER = envVal(import.meta.env.VITE_MS_VACINAS_AUTH_HEADER, GLOBAL_MS_AUTH_HEADER);
export const MS_VACINAS_AUTH_SCHEME = envVal(import.meta.env.VITE_MS_VACINAS_AUTH_SCHEME, GLOBAL_MS_AUTH_SCHEME);

// Optional extra query params for listing animais (e.g., include inactive with history)
// Example: VITE_MS_PRONTUARIO_ANIMAIS_LIST_PARAMS="include_inactive_with_history=true"
export const MS_PRONTUARIO_ANIMAIS_LIST_PARAMS = envVal(import.meta.env.VITE_MS_PRONTUARIO_ANIMAIS_LIST_PARAMS, '');
