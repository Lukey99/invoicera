'use client';
import { createContext, useContext, useMemo, useState } from 'react';

type User = { id: string; email: string } | null;

type AuthContextValue = {
  user: User;
  loginDemo: () => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loginDemo: async () => {
        // Appel MSW pour simuler la connexion
        await fetch('/api/auth/login-demo', { method: 'POST' });
        setUser({ id: 'demo', email: 'demo@invoicera.dev' });
      },
      logout: () => setUser(null),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }
  return <>{children}</>;
}
