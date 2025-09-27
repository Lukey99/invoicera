import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '../../app/(app)/dashboard/page';

// Mock des hooks de données
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: [
      {
        id: 'in_001',
        number: 'INV-2025-001',
        customer: 'Acme Corp',
        total: 842000, // 8420€ en centimes
        currency: 'EUR',
        status: 'paid',
        created_at: '2025-01-15T10:00:00Z',
      },
    ],
    loading: false,
  }),
}));

jest.mock('../../app/(app)/hooks/useDeliveries', () => ({
  useDeliveries: () => ({
    deliveries: [
      {
        id: 'del_001',
        reference: 'LIV-2025-0101-001',
        status: 'in_transit',
        collection: 'Collection Printemps',
        supplier: 'Fournisseur A',
        updated_at: '2025-01-15T10:00:00Z',
      },
    ],
    loading: false,
  }),
}));

jest.mock('../../app/(app)/hooks/useClients', () => ({
  useClients: () => ({
    clients: [
      { id: 'client_001', name: 'Client A' },
      { id: 'client_002', name: 'Client B' },
    ],
    loading: false,
  }),
}));

// Mock des composants
jest.mock('../../app/(app)/components/RevenueChart', () => {
  return function MockRevenueChart() {
    return <div data-testid="revenue-chart">Revenue Chart</div>;
  };
});

jest.mock('../../app/(app)/components/QuickActions', () => {
  return function MockQuickActions() {
    return <div data-testid="quick-actions">Quick Actions</div>;
  };
});

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dashboard with correct title and description', () => {
    render(<DashboardPage />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText("Vue d'overview de votre activité")).toBeInTheDocument();
  });

  it('displays loading state initially', () => {
    render(<DashboardPage />);

    expect(screen.getByText('Chargement du dashboard...')).toBeInTheDocument();
  });

  it('displays content after loading', async () => {
    render(<DashboardPage />);

    // Attendre que le chargement soit terminé
    await waitFor(
      () => {
        expect(screen.queryByText('Chargement du dashboard...')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // Vérifier que les métriques sont affichées
    expect(screen.getByText("Chiffre d'affaires")).toBeInTheDocument();
    expect(screen.getByText('Taux de paiement')).toBeInTheDocument();
    expect(screen.getByText('Livraisons en cours')).toBeInTheDocument();
    expect(screen.getByText('Clients')).toBeInTheDocument();
  });

  it('displays delivery notifications section', async () => {
    render(<DashboardPage />);

    // Attendre que le chargement soit terminé
    await waitFor(
      () => {
        expect(screen.queryByText('Chargement du dashboard...')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // Vérifier que les notifications de livraison sont présentes
    expect(screen.getByText('Livraisons récentes')).toBeInTheDocument();
    expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
  });

  it('displays recent invoices section', async () => {
    render(<DashboardPage />);

    // Attendre que le chargement soit terminé
    await waitFor(
      () => {
        expect(screen.queryByText('Chargement du dashboard...')).not.toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    // Vérifier que la section des factures récentes est présente
    expect(screen.getByText('Factures récentes')).toBeInTheDocument();
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
  });
});
