'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Simulate checking for a session on mount
    const token = localStorage.getItem('demo_auth_token');
    if (token === 'mock-token') {
      setIsAuthenticated(true);
    }
  }, []);

  const loginDemo = async () => {
    // Simulate API call
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        localStorage.setItem('demo_auth_token', 'mock-token');
        setIsAuthenticated(true);
        resolve();
      }, 500);
    });
  };

  const logout = async () => {
    // Simulate API call
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        localStorage.removeItem('demo_auth_token');
        setIsAuthenticated(false);
        resolve();
      }, 300);
    });
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return (
      <main className="min-h-dvh flex items-center justify-center p-6">
        <div className="card p-6 w-full max-w-sm">
          <h1 className="text-xl font-semibold mb-2">Connexion requise</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">
            Veuillez vous connecter pour accéder à cette page.
          </p>
          <button
            className="btn-primary w-full h-10 rounded-md font-medium"
            onClick={() => {
              window.location.href = '/login';
            }}
          >
            Aller à la connexion
          </button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}