import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const readAdmin = () => {
  try {
    return JSON.parse(localStorage.getItem('cms_admin')) || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => (localStorage.getItem('cms_token') ? readAdmin() : null));

  const persist = (data) => {
    localStorage.setItem('cms_token', data.token);
    localStorage.setItem('cms_admin', JSON.stringify(data.admin));
    setAdmin(data.admin);
    return data.admin;
  };

  const login = useCallback(async (credentials) => persist(await authApi.login(credentials)), []);
  const register = useCallback(async (payload) => persist(await authApi.register(payload)), []);

  const logout = useCallback(() => {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_admin');
    setAdmin(null);
  }, []);

  useEffect(() => {
    window.addEventListener('cms:logout', logout);
    return () => window.removeEventListener('cms:logout', logout);
  }, [logout]);

  const value = useMemo(
    () => ({ admin, isAuthenticated: !!admin, isSuperAdmin: admin?.role === 'superadmin', login, register, logout }),
    [admin, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
