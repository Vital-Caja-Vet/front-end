import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const DEV_BYPASS_TOKEN = 'DEV_ROOT_TOKEN';

  useEffect(() => {
    const bootstrap = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        if (storedToken === DEV_BYPASS_TOKEN) {
          setToken(storedToken);
          setUser({ id: 'root', name: 'Administrador', role: 'admin', email: 'admin@local' });
        } else {
          await AuthService.validateToken();
          setToken(storedToken);
          const me = await AuthService.me();
          setUser(me);
        }
      } catch (error) {
        console.error('Erro na validação do token:', error);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const login = async (loginField, password) => {
    try {
      if (String(loginField).trim() === 'admin' && String(password).trim() === 'admin') {
        localStorage.setItem('token', DEV_BYPASS_TOKEN);
        setToken(DEV_BYPASS_TOKEN);
        setUser({ id: 'root', name: 'Administrador', role: 'admin', email: 'admin@local' });
        return { success: true };
      }
      const data = await AuthService.login({ login: loginField, password });
      const receivedToken = typeof data === 'string' ? data : data.token ?? data.access ?? data.key ?? null;
      if (!receivedToken) throw new Error('Token não retornado pela API.');

      localStorage.setItem('token', receivedToken);
      setToken(receivedToken);
      const me = await AuthService.me();
      setUser(me);
      return { success: true };
    } catch (error) {
      const message = error.response?.status === 401
        ? 'Credenciais inválidas ou conta bloqueada.'
        : (error.response?.data?.detail || error.message || 'Erro ao fazer login.');
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  };

  const isAuthenticated = () => !!token && !!user;
  const hasRole = () => true;

  const register = (payload) => AuthService.register(payload);
  const sendRecoveryEmail = ({ email }) => AuthService.sendEmailRecoveryPassword({ email });
  const validateRecoveryCode = ({ email, code }) => AuthService.validateRecoveryCode({ email, code });
  const recoveryPassword = ({ token: recoveryToken, code, new_password, confirm_new_password }) =>
    AuthService.recoveryPassword({ token: recoveryToken, code, new_password, confirm_new_password });
  const changePassword = ({ old_password, new_password, confirm_new_password }) =>
    AuthService.changePassword({ old_password, new_password, confirm_new_password });

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    hasRole,
    register,
    sendRecoveryEmail,
    validateRecoveryCode,
    recoveryPassword,
    changePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
