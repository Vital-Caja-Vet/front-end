import api from './api';

export const AuthService = {
  async login({ login, password }) {
    const { data } = await api.post('/auth/login/', { login, password });
    return data;
  },

  async register(payload) {
    const { data } = await api.post('/auth/register/', payload);
    return data;
  },

  async sendEmailRecoveryPassword({ email }) {
    const { data } = await api.post('/auth/send-email-recovery-password/', { email });
    return data;
  },

  async validateRecoveryCode({ email, code }) {
    const res = await api.post('/auth/validate-recovery-code/', { email, code });
    const headers = res.headers || {};
    const headerToken = headers.authorization || headers.Authorization;
    const data = res.data;

    let token = null;
    if (typeof data === 'string') {
      token = data;
    } else if (data && typeof data === 'object') {
      token = data.temporary_token || data.token || data.access || data.key || data.Authorization || data.auth || data.recovery_token || null;
    }
    if (!token && typeof headerToken === 'string') {
      token = headerToken;
    }

    const body = data && typeof data === 'object' ? data : {};

    if (token) {
      try { localStorage.setItem('recovery_token', token); } catch (error) {
        console.error('Erro ao salvar recovery_token:', error);
      }
      if (body.expire_at) {
        try { localStorage.setItem('recovery_token_expires', body.expire_at); } catch (error) {
          console.error('Erro ao salvar recovery_token_expires:', error);
        }
      }
    }

    return { ...body, token };
  },

  async recoveryPassword({ token, code, new_password, confirm_new_password }) {
    let headerToken = token || null;
    if (!headerToken) {
      try { headerToken = localStorage.getItem('recovery_token'); } catch (error) {
        console.error('Erro ao recuperar recovery_token:', error);
      }
    }
    const { data } = await api.patch(
      '/auth/recovery-password/',
      { code, new_password, confirm_new_password },
      { headers: { Authorization: headerToken } }
    );
    return data;
  },

  async validateToken() {
    const { data } = await api.get('/auth/validate-token/');
    return data;
  },

  async me() {
    const { data } = await api.get('/profile/me/');
    return data;
  },

  async logout() {
    const { data, status } = await api.post('/profile/logout/', {});
    return { data, status };
  },

  async changePassword({ old_password, new_password, confirm_new_password }) {
    const { data } = await api.patch('/profile/change-password/', {
      old_password,
      new_password,
      confirm_new_password,
    });
    return data;
  },
};
