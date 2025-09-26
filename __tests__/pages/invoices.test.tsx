import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';

// Mock useDeliveryNotifications
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    notifications: [],
    updateStatus: jest.fn(),
    viewDetails: jest.fn(),
    createDelivery: jest.fn(),
    deliveries: [],
  }),
}));

// Mock useInvoices
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: [
      {
        id: 'in_001',
        number: 'INV-2025-001',
        status: 'paid',
        customer: 'Boutique Mode Paris',
        total: 125000,
        currency: 'eur',
        created_at: '2025-01-15T10:00:00Z',
        paid_at: '2025-01-16T14:30:00Z',
        delivery_id: 'del_001',
      },
      {
        id: 'in_002',
        number: 'INV-2025-002',
        status: 'open',
        customer: 'Fashion Store Lyon',
        total: 85000,
        currency: 'eur',
        created_at: '2025-01-10T09:00:00Z',
        paid_at: null,
        delivery_id: null,
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
    updateInvoice: jest.fn(),
    getInvoicesWithoutDelivery: jest.fn(),
  }),
}));

// Mock useTableViews
jest.mock('../../app/(app)/hooks/useTableViews', () => ({
  useTableViews: () => ({
    views: [],
    loading: false,
    createView: jest.fn(),
    updateView: jest.fn(),
    deleteView: jest.fn(),
    duplicateView: jest.fn(),
    setAsDefault: jest.fn(),
  }),
}));

// Mock Next.js navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('InvoicesPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders invoices page with correct title and description', () => {
    render(<InvoicesPage />);

    expect(screen.getByText('Factures Stripe')).toBeInTheDocument();
    expect(
      screen.getByText('Gérez vos factures Stripe et créez des tickets de livraison')
    ).toBeInTheDocument();
  });

  it('displays metrics grid', () => {
    render(<InvoicesPage />);

    expect(screen.getByText('CA total')).toBeInTheDocument();
    expect(screen.getByText('Factures impayées')).toBeInTheDocument();
    expect(screen.getByText('Taux de paiement')).toBeInTheDocument();
    expect(screen.getByText('Sans livraison')).toBeInTheDocument();
  });

  it('displays search input', () => {
    render(<InvoicesPage />);

    expect(screen.getByPlaceholderText('Rechercher par numéro, client...')).toBeInTheDocument();
  });

  it('displays table headers', () => {
    render(<InvoicesPage />);

    expect(screen.getByText('Facture')).toBeInTheDocument();
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Montant')).toBeInTheDocument();
    expect(screen.getByText('Créée le')).toBeInTheDocument();
    expect(screen.getByText('Payée le')).toBeInTheDocument();
    expect(screen.getByText('Livraison')).toBeInTheDocument();
  });

  it('displays invoice data correctly', async () => {
    render(<InvoicesPage />);

    // Attendre que les données se chargent
    await waitFor(() => {
      expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
      expect(screen.getByText('Boutique Mode Paris')).toBeInTheDocument();
      expect(screen.getByText('1250 €')).toBeInTheDocument();
    });
  });

  it('displays create delivery buttons for paid invoices', async () => {
    render(<InvoicesPage />);

    // Attendre que les données se chargent et vérifier les boutons "Créer"
    await waitFor(() => {
      const createButtons = screen.getAllByText('Créer');
      expect(createButtons.length).toBeGreaterThan(0);
    });
  });

  it('displays view delivery buttons for invoices with delivery', async () => {
    render(<InvoicesPage />);

    // Attendre que les données se chargent et vérifier les boutons "Voir ticket"
    await waitFor(() => {
      const viewButtons = screen.getAllByText('Voir ticket');
      expect(viewButtons.length).toBeGreaterThan(0);
    });
  });
});
