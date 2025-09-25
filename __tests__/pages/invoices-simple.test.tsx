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
    expect(screen.getByText('CA ce mois')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<InvoicesPage />);
    expect(screen.getByPlaceholderText('Rechercher par numéro, client...')).toBeInTheDocument();
  });

  it('renders filter select', () => {
    render(<InvoicesPage />);
    expect(screen.getByLabelText('Filtrer par statut')).toBeInTheDocument();
  });

  it('renders data table', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('Facture')).toBeInTheDocument();
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Montant')).toBeInTheDocument();
    expect(screen.getByText('Statut')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('renders invoice data', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getAllByText('12.50 €')).toHaveLength(2);
  });
});
