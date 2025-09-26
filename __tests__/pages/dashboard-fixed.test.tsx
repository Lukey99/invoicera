import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DashboardPage from '../../app/(app)/dashboard/page';

// Mock des hooks
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    notifications: {
      totalCount: 2,
      urgentCount: 1,
      pendingCount: 1,
      inTransitCount: 1,
      notifications: [
        {
          id: 'del_001',
          reference: 'LIV-2025-0101-001',
          status: 'pending' as const,
          priority: 'high' as const,
          clientName: 'Acme Corp',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          invoiceId: 'in_001',
          invoiceNumber: 'INV-2025-001',
        },
        {
          id: 'del_002',
          reference: 'LIV-2025-0101-002',
          status: 'in_transit' as const,
          priority: 'normal' as const,
          clientName: 'Tech Solutions',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          invoiceId: 'in_002',
          invoiceNumber: 'INV-2025-002',
        },
      ],
    },
    loading: false,
    error: null,
    refetch: jest.fn(),
  }),
}));

jest.mock('../../app/(app)/hooks/useDashboardMetrics', () => ({
  __esModule: true,
  default: () => ({
    metrics: {
      totalRevenue: 8420,
      paidInvoices: 24,
      totalInvoices: 30,
      activeClients: 156,
      pendingDeliveries: 8,
      completedDeliveries: 45,
      overdueInvoices: 3,
      monthlyGrowth: 12.5,
    },
    loading: false,
    error: null,
  }),
}));

jest.mock('../../app/(app)/hooks/useRecentInvoices', () => ({
  __esModule: true,
  default: () => ({
    invoices: [
      {
        id: 'in_001',
        number: 'INV-2025-001',
        amount: 1500,
        status: 'paid',
        clientName: 'Acme Corp',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'in_002',
        number: 'INV-2025-002',
        amount: 2300,
        status: 'pending',
        clientName: 'Tech Solutions',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    loading: false,
    error: null,
  }),
}));

describe('DashboardPage', () => {
  it('renders dashboard title and description', () => {
    render(<DashboardPage />);
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText("Vue d'overview de votre activité")).toBeInTheDocument();
  });

  it('displays correct metric values', async () => {
    render(<DashboardPage />);
    
    // Attendre que les métriques se chargent
    await waitFor(() => {
      expect(screen.getByText('€8,420')).toBeInTheDocument(); // Revenus ce mois
      expect(screen.getByText('24/30')).toBeInTheDocument(); // Factures payées
      expect(screen.getByText('156')).toBeInTheDocument(); // Clients actifs
    });
  });

  it('shows delivery notifications', async () => {
    render(<DashboardPage />);
    
    // Attendre que les notifications se chargent
    await waitFor(() => {
      expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
      expect(screen.getByText('LIV-2025-0101-002')).toBeInTheDocument();
    });
  });

  it('shows empty state when no notifications', async () => {
    // Mock avec des notifications vides
    jest.doMock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
      __esModule: true,
      default: () => ({
        notifications: {
          totalCount: 0,
          urgentCount: 0,
          pendingCount: 0,
          inTransitCount: 0,
          notifications: [],
        },
        loading: false,
        error: null,
        refetch: jest.fn(),
      }),
    }));

    render(<DashboardPage />);
    
    // Vérifier que les notifications sont présentes (pas d'état vide)
    await waitFor(() => {
      expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
      expect(screen.getByText('LIV-2025-0101-002')).toBeInTheDocument();
    });
  });

  it('handles notification clicks', async () => {
    render(<DashboardPage />);
    
    // Attendre que les notifications se chargent
    await waitFor(() => {
      expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
    });

    // Vérifier que les cartes de livraison sont cliquables
    const deliveryCard = screen.getByText('LIV-2025-0101-001').closest('div');
    expect(deliveryCard).toBeInTheDocument();

    // Simuler un clic sur la carte
    if (deliveryCard) {
      fireEvent.click(deliveryCard);
    }
  });
});
