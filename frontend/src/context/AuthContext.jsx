import { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('interviewlab_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('interviewlab_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiClient
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('interviewlab_user', JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem('interviewlab_token');
        localStorage.removeItem('interviewlab_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (data) => {
    localStorage.setItem('interviewlab_token', data.token);
    localStorage.setItem('interviewlab_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    persistSession(data);
    return data.user;
  };

  const signup = async (name, email, password) => {
    const { data } = await apiClient.post('/auth/signup', { name, email, password });
    persistSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('interviewlab_token');
    localStorage.removeItem('interviewlab_user');
    localStorage.removeItem('interviewlab_active_docs');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
