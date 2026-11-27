import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('alma_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('alma_token');
      if (token) {
        try {
          const res = await api.getProfile();
          if (res.success && res.data) {
            setUser(res.data);
            localStorage.setItem('alma_user', JSON.stringify(res.data));
          } else {
            // Keep user from storage if offline, or logout if token expired
            if (res.message === 'Unauthenticated') {
              logout();
            }
          }
        } catch (e) {
          console.warn('Auth verification error', e);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('alma_token', res.data.api_token);
      localStorage.setItem('alma_user', JSON.stringify(res.data));
      return { success: true, user: res.data };
    }
    return { success: false, message: res.message || 'Login failed' };
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('alma_token', res.data.api_token);
      localStorage.setItem('alma_user', JSON.stringify(res.data));
      return { success: true, user: res.data };
    }
    return { success: false, message: res.message || 'Registration failed' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('alma_token');
    localStorage.removeItem('alma_user');
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
