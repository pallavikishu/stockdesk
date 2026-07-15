import { createContext, useContext, useState, useCallback } from 'react';
import { loginUser, registerUser } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('stockdesk_user');
    return stored ? JSON.parse(stored) : null;
  });

  const persist = (data) => {
    const currentUser = { userId: data.userId, username: data.username, role: data.role };
    localStorage.setItem('stockdesk_token', data.token);
    localStorage.setItem('stockdesk_user', JSON.stringify(currentUser));
    setUser(currentUser);
    return currentUser;
  };

  const login = useCallback(async (username, password) => {
    const data = await loginUser(username, password);
    return persist(data);
  }, []);

  const register = useCallback(async (username, email, password) => {
    const data = await registerUser(username, email, password);
    return persist(data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('stockdesk_token');
    localStorage.removeItem('stockdesk_user');
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (...roles) => user != null && roles.includes(user.role),
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
