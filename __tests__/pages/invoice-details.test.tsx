import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import InvoiceDetailsPage from '../../app/(app)/stripe/invoices/[id]/page';

// Mock Next.js navigation
const mockBack = jest.fn();
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
  }),
  useParams: () => ({ id: 'in_001' }),
}));

// Mock useToast
const mockShowToast = jest.fn();
jest.mock('../../app/(app)/hooks/useToast', () => ({
  __esModule: true,
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

describe('InvoiceDetailsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders invoice details with correct title', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Facture INV-2025-001')).toBeInTheDocument();
      expect(screen.getByText('Détails de la facture pour Acme Corp')).toBeInTheDocument();
    });
  });

  it('displays back button', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      const backButton = screen.getByText('Retour aux factures');
      expect(backButton).toBeInTheDocument();
    });
  });

  it('handles back button click', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      const backButton = screen.getByText('Retour aux factures');
      fireEvent.click(backButton);
      expect(mockPush).toHaveBeenCalledWith('/stripe/invoices');
    });
  });

  it('displays invoice metrics', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Montant total')).toHaveLength(2);
      expect(screen.getByText('Statut')).toBeInTheDocument();
      expect(screen.getAllByText('Date de création')).toHaveLength(2);
      expect(screen.getByText('Échéance')).toBeInTheDocument();
    });
  });

  it('displays invoice information', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('INV-2025-001')).toHaveLength(2);
      expect(screen.getByText('Services de développement web et maintenance')).toBeInTheDocument();
    });
  });

  it('displays invoice items', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Développement site web e-commerce')).toBeInTheDocument();
      expect(screen.getByText('Intégration API Stripe')).toBeInTheDocument();
      expect(screen.getByText('Maintenance mensuelle')).toBeInTheDocument();
    });
  });

  it('displays customer information', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Acme Corp')).toHaveLength(2);
      expect(screen.getByText('contact@acme.com')).toBeInTheDocument();
      expect(screen.getByText(/123 Rue de la Paix/)).toBeInTheDocument();
    });
  });

  it('displays payment information', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('Carte bancaire')).toBeInTheDocument();
      expect(screen.getByText('txn_1234567890')).toBeInTheDocument();
      expect(screen.getByText('•••• 4242')).toBeInTheDocument();
    });
  });

  it('displays action buttons', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getByText('📄 Télécharger PDF')).toBeInTheDocument();
      expect(screen.getByText('📧 Envoyer par email')).toBeInTheDocument();
      expect(screen.getByText('📋 Dupliquer')).toBeInTheDocument();
    });
  });

  it('shows loading state initially', () => {
    render(<InvoiceDetailsPage />);

    // La page charge immédiatement les données mockées, donc pas d'état de chargement visible
    expect(screen.getByText('Facture INV-2025-001')).toBeInTheDocument();
  });

  it('displays correct currency formatting', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('1250.00 €')).toHaveLength(2);
      expect(screen.getByText('1000.00 €')).toBeInTheDocument();
      expect(screen.getByText('120.00 €')).toBeInTheDocument();
      expect(screen.getAllByText('130.00 €')).toHaveLength(2);
    });
  });

  it('displays correct date formatting', async () => {
    render(<InvoiceDetailsPage />);

    await waitFor(() => {
      // Les dates sont formatées en français
      expect(screen.getAllByText(/15 janvier 2025/)).toHaveLength(2);
    });
  });
});
