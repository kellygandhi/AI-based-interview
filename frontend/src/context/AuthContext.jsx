import { createContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, fetchCurrentUser } from '../api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('mockmate_token'));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const persistSession = (newToken, newUser) => {
    localStorage.setItem('mockmate_token', newToken);
    localStorage.setItem('mockmate_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = useCallback(() => {
    localStorage.removeItem('mockmate_token');
    localStorage.removeItem('mockmate_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await fetchCurrentUser();
        setUser(data.user);
      } catch (_err) {
        clearSession();
      } finally {
        setLoading(false);
      }
    }
    hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    setError('');
    try {
      const { data } = await loginUser({ email, password });
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in. Please try again.');
      return false;
    }
  };

  const register = async (name, email, password) => {
    setError('');
    try {
      const { data } = await registerUser({ name, email, password });
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create your account.');
      return false;
    }
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, error, login, register, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
