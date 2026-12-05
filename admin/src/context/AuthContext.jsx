import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(authService.hasToken());

  useEffect(() => {
    if (!authService.hasToken()) return;
    authService
      .me()
      .then(setAdmin)
      .catch(() => authService.logout())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const a = await authService.login(email, password);
    setAdmin(a);
    return a;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setAdmin(null);
  }, []);

  return <AuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
