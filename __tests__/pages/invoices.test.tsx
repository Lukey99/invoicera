import React from 'react';
import { render, screen } from '@testing-library/react';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';

// Mock useDeliveryNotifications
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    notifications: [],
    updateStatus: jest.fn(),
    viewDetails: jest.fn(),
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
    expect(screen.getByText('Gérez vos factures Stripe et créez des tickets de livraison')).toBeInTheDocument();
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

  it('displays invoice data correctly', () => {
    render(<InvoicesPage />);

    // Vérifier la présence de données de factures
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
    expect(screen.getByText('Boutique Mode Paris')).toBeInTheDocument();
    expect(screen.getByText('1250 €')).toBeInTheDocument();
  });

  it('displays create delivery buttons for paid invoices', () => {
    render(<InvoicesPage />);

    // Vérifier que les boutons "Créer" sont présents pour les factures payées
    const createButtons = screen.getAllByText('Créer');
    expect(createButtons.length).toBeGreaterThan(0);
  });

  it('displays view delivery buttons for invoices with delivery', () => {
    render(<InvoicesPage />);

    // Vérifier que les boutons "Voir ticket" sont présents pour les factures avec livraison
    const viewButtons = screen.getAllByText('Voir ticket');
    expect(viewButtons.length).toBeGreaterThan(0);
  });
});
