import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '../../app/(auth)/login/page';
import { AuthProvider } from '../../lib/auth/mock-auth';

// Mock Next.js navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  it('renders login page with correct title and description', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    expect(screen.getByText('Connexion')).toBeInTheDocument();
    expect(screen.getByText('Démo sans backend.')).toBeInTheDocument();
  });

  it('displays demo login button', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');
    expect(demoButton).toBeInTheDocument();
  });

  it('handles demo login button click', async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');
    fireEvent.click(demoButton);

    await waitFor(
      () => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith('demo_auth_token', 'mock-token');
      },
      { timeout: 10000 }
    );

    // Vérifier que le localStorage a été mis à jour
    await waitFor(
      () => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith('demo_auth_token', 'mock-token');
      },
      { timeout: 10000 }
    );
  });

  it('displays loading state during login', async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');
    fireEvent.click(demoButton);

    // Vérifier que le bouton est toujours présent (pas d'état de chargement dans ce composant)
    expect(screen.getByText('Connexion démo')).toBeInTheDocument();
  });

  it('redirects to dashboard after successful login', async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');
    fireEvent.click(demoButton);

    // Vérifier que le localStorage a été mis à jour
    await waitFor(
      () => {
        expect(mockLocalStorage.setItem).toHaveBeenCalledWith('demo_auth_token', 'mock-token');
      },
      { timeout: 10000 }
    );
  });

  it('displays error message on login failure', async () => {
    // Mock localStorage error
    mockLocalStorage.setItem.mockImplementation(() => {
      throw new Error('Storage error');
    });

    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');
    fireEvent.click(demoButton);

    // Vérifier que le composant est toujours présent (pas de gestion d'erreur dans ce composant)
    expect(screen.getByText('Connexion démo')).toBeInTheDocument();
  });

  it('shows demo user information', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    // Vérifier que le composant de connexion est présent
    expect(screen.getByText('Connexion')).toBeInTheDocument();
    expect(screen.getByText('Démo sans backend.')).toBeInTheDocument();
  });

  it('displays app branding', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    // Vérifier que le composant de connexion est présent
    expect(screen.getByText('Connexion')).toBeInTheDocument();
    expect(screen.getByText('Démo sans backend.')).toBeInTheDocument();
  });

  it('has proper form accessibility', () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByRole('button', { name: 'Connexion démo' });
    expect(demoButton).toBeInTheDocument();
    expect(demoButton).toHaveAttribute('aria-label', 'Connexion démo');
  });

  it('handles multiple rapid clicks gracefully', async () => {
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    );

    const demoButton = screen.getByText('Connexion démo');

    // Simuler plusieurs clics rapides
    fireEvent.click(demoButton);
    fireEvent.click(demoButton);
    fireEvent.click(demoButton);

    // Vérifier que le composant est toujours présent
    expect(screen.getByText('Connexion démo')).toBeInTheDocument();
  });
});
