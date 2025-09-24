import { render, screen } from '@testing-library/react';
import SettingsPage from '../../app/(app)/settings/page';

// Mock the components
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children, title }: any) {
    return (
      <div data-testid="page-layout">
        <h1>{title}</h1>
        {children}
      </div>
    );
  };
});

describe('SettingsPage', () => {
  it('renders page title', () => {
    render(<SettingsPage />);
    expect(screen.getByText('Paramètres')).toBeInTheDocument();
  });

  it('renders all settings panels', () => {
    render(<SettingsPage />);

    expect(screen.getByText('Profil')).toBeInTheDocument();
    expect(screen.getByText('Stripe')).toBeInTheDocument();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
    expect(screen.getByText('Apparence')).toBeInTheDocument();
  });

  it('renders profile settings', () => {
    render(<SettingsPage />);

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('demo@invoicera.dev')).toBeInTheDocument();
    expect(screen.getByText('ID Utilisateur')).toBeInTheDocument();
    expect(screen.getByText('demo')).toBeInTheDocument();
    expect(screen.getByText('Modifier le profil')).toBeInTheDocument();
  });

  it('renders Stripe settings', () => {
    render(<SettingsPage />);

    expect(screen.getByText('Clé API')).toBeInTheDocument();
    expect(screen.getByText('sk_test_••••••••••••••••')).toBeInTheDocument();
    expect(screen.getByText('Mode')).toBeInTheDocument();
    expect(screen.getByText('Test (Démo)')).toBeInTheDocument();
    expect(screen.getByText('Configurer Stripe')).toBeInTheDocument();
  });

  it('renders workspace settings', () => {
    render(<SettingsPage />);

    expect(screen.getByText('Nom')).toBeInTheDocument();
    expect(screen.getByText('Demo Workspace')).toBeInTheDocument();
    expect(screen.getByText('Domaine')).toBeInTheDocument();
    expect(screen.getByText('invoicera.dev')).toBeInTheDocument();
    expect(screen.getByText('Modifier le workspace')).toBeInTheDocument();
  });

  it('renders appearance settings', () => {
    render(<SettingsPage />);

    expect(screen.getByText('Thème')).toBeInTheDocument();
    expect(screen.getByText('Système (Auto)')).toBeInTheDocument();
    expect(screen.getByText('Langue')).toBeInTheDocument();
    expect(screen.getByText('Français')).toBeInTheDocument();
    expect(screen.getByText('Personnaliser')).toBeInTheDocument();
  });
});
