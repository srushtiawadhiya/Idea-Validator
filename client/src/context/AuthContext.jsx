import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if we have a valid session via cookies
  useEffect(() => {
    (async () => {
      try {
        const data = await api.get('/auth/me');
        setUser(data.user);
      } catch (err) {
        console.error('[AuthContext] Session check failed:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.post('/auth/register', payload, { skipAuth: true });
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await api.post('/auth/login', payload, { skipAuth: true });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
  const data = await api.patch('/auth/profile', payload);

  setUser(data.user);

  return data.user;
}, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout , updateProfile}}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
