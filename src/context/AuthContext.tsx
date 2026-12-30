import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { auth, users } from '@/lib/api';
import type { User } from '@/types';

interface AuthValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (body: { name: string; email: string; phone: string; password: string; passwordConfirm: string }) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (body: { name?: string; email?: string; phone?: string }) => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  deactivate: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(auth.current());
    setReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user: next } = await auth.login(email, password);
    setUser(next);
    return next;
  }, []);

  const signup = useCallback<AuthValue['signup']>(async (body) => {
    const { user: next } = await auth.signup(body);
    setUser(next);
    return next;
  }, []);

  const logout = useCallback(async () => {
    await auth.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback<AuthValue['updateProfile']>(async (body) => {
    const next = await users.updateMyData(body);
    setUser(next);
  }, []);

  const changePassword = useCallback<AuthValue['changePassword']>(async (current, nextPassword) => {
    await users.changeMyPassword(current, nextPassword);
  }, []);

  const deactivate = useCallback(async () => {
    await users.deactivate();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, signup, logout, updateProfile, changePassword, deactivate }),
    [user, ready, login, signup, logout, updateProfile, changePassword, deactivate],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
