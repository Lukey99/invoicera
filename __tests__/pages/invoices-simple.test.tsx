import React from 'react';
import { render, screen } from '@testing-library/react';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';

// Mock useDeliveryNotifications
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    createDelivery: jest.fn(),
    deliveries: [],
  }),
}));

describe('InvoicesPage Simple', () => {
  it('renders page title', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('Factures Stripe')).toBeInTheDocument();
  });

  it('renders metrics', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('CA total')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<InvoicesPage />);
    expect(screen.getByPlaceholderText('Rechercher par numéro, client...')).toBeInTheDocument();
  });

  it('renders filter select', () => {
    render(<InvoicesPage />);
    // Vérifier qu'il y a un sélecteur de statut (peut être dans la toolbar)
    const statusSelect =
      screen.queryByDisplayValue('Tous les statuts') || screen.queryByText('Tous les statuts');
    expect(statusSelect).toBeInTheDocument();
  });

  it('renders data table', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('Facture')).toBeInTheDocument();
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Montant')).toBeInTheDocument();
    expect(screen.getByText('Créée le')).toBeInTheDocument();
    expect(screen.getByText('Payée le')).toBeInTheDocument();
    expect(screen.getByText('Livraison')).toBeInTheDocument();
  });

  it('renders invoice data', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
    expect(screen.getByText('Boutique Mode Paris')).toBeInTheDocument();
    expect(screen.getByText('1250 €')).toBeInTheDocument();
  });
});
