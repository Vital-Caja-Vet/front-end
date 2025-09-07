import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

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

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      try {
        const decodedToken = jwtDecode(storedToken);
        const currentTime = Date.now() / 1000;
        
        if (decodedToken.exp > currentTime) {
          setToken(storedToken);
          setUser(decodedToken);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Token inválido:', error);
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      // Simulando autenticação com dados mockados
      const mockUsers = [
        {
          id: 1,
          email: 'admin@vitalcaja.com',
          password: 'admin123',
          name: 'Dr. João Silva',
          role: 'admin',
          crv: '12345-SP'
        },
        {
          id: 2,
          email: 'vet@vitalcaja.com',
          password: 'vet123',
          name: 'Dra. Maria Santos',
          role: 'veterinario',
          crv: '67890-SP'
        },
        {
          id: 3,
          email: 'atendente@vitalcaja.com',
          password: 'atendente123',
          name: 'Ana Costa',
          role: 'atendente'
        }
      ];

      const foundUser = mockUsers.find(u => u.email === email && u.password === password);
      
      if (!foundUser) {
        throw new Error('Credenciais inválidas');
      }

      // Simulando um JWT token
      const mockToken = btoa(JSON.stringify({
        sub: foundUser.id,
        email: foundUser.email,
        name: foundUser.name,
        role: foundUser.role,
        crv: foundUser.crv,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 horas
      }));

      localStorage.setItem('token', mockToken);
      setToken(mockToken);
      setUser(foundUser);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = () => {
    return !!token && !!user;
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated,
    hasRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

