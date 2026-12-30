import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications/me');
      setUnreadCount(data.unreadCount || 0);
    } catch {
      setUnreadCount(0);
    }
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('erp_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      fetchUnread();
    } catch {
      localStorage.removeItem('erp_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [fetchUnread]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('erp_token', data.token);
    setUser(data.user);
    fetchUnread();
    return data.user;
  };

  const registerAdmin = async (payload) => {
    const { data } = await api.post('/auth/admin/register', payload);
    localStorage.setItem('erp_token', data.token);
    setUser(data.user);
    fetchUnread();
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem('erp_token');
    setUser(null);
    setUnreadCount(0);
  };

  return (
    <AuthContext.Provider value={{ user, loading, unreadCount, setUnreadCount, fetchUnread, login, registerAdmin, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
