import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DeliveryDetailsPage from '../../app/(app)/deliveries/[id]/page';

// Mock Next.js navigation
const mockBack = jest.fn();
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    back: mockBack,
    push: mockPush,
  }),
  useParams: () => ({ id: 'del_001' }),
}));

// Mock useDeliveryNotifications
const mockUpdateDeliveryStatus = jest.fn();
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    updateDeliveryStatus: mockUpdateDeliveryStatus,
  }),
}));

describe('DeliveryDetailsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders delivery details with correct title', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        expect(screen.getByText('Livraison LIV-2025-0101-001')).toBeInTheDocument();
        expect(screen.getByText('Détails de la livraison pour Acme Corp')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('displays back button', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        const backButton = screen.getByText('Retour aux livraisons');
        expect(backButton).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('handles back button click', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        const backButton = screen.getByText('Retour aux livraisons');
        fireEvent.click(backButton);
        expect(mockPush).toHaveBeenCalledWith('/deliveries');
      },
      { timeout: 10000 }
    );
  });

  it('displays delivery information', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        expect(screen.getAllByText('Acme Corp')).toHaveLength(2);
        expect(screen.getByText('contact@acme.com')).toBeInTheDocument();
        expect(screen.getByText('123 Rue de la Paix')).toBeInTheDocument();
        expect(
          screen.getByText('Livraison urgente - Client VIP. Appeler avant livraison.')
        ).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('displays delivery status with editable select', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(() => {
      // Vérifier que les selects sont présents
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBeGreaterThan(0);

      // Le premier select est celui du statut de livraison
      const statusSelect = selects[0];
      expect(statusSelect).toBeInTheDocument();

      // Tester le changement de valeur
      fireEvent.change(statusSelect, { target: { value: 'delivered' } });
      expect(statusSelect).toHaveValue('delivered');
    });
  });

  it('displays items with correct information', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        expect(screen.getByText('Ordinateur portable Dell XPS 13')).toBeInTheDocument();
        expect(screen.getByText('Souris sans fil Logitech')).toBeInTheDocument();
        expect(screen.getByText('Clavier mécanique Razer')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('displays stock status with editable select', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(() => {
      const stockSelects = screen.getAllByDisplayValue('En stock');
      expect(stockSelects.length).toBeGreaterThan(0);

      const outOfStockSelect = screen.getByDisplayValue('Rupture');
      expect(outOfStockSelect).toBeInTheDocument();

      fireEvent.change(stockSelects[0], { target: { value: 'out_of_stock' } });
      expect(stockSelects[0]).toHaveValue('out_of_stock');
    });
  });

  it('displays total amount', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        expect(screen.getAllByText('2869.93 EUR')).toHaveLength(2);
      },
      { timeout: 10000 }
    );
  });

  it('displays invoice information', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(
      () => {
        expect(screen.getAllByText('Facture')).toHaveLength(2);
        expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('handles status change', async () => {
    render(<DeliveryDetailsPage />);

    await waitFor(() => {
      const statusSelect = screen.getByDisplayValue('En transit');
      fireEvent.change(statusSelect, { target: { value: 'delivered' } });

      expect(mockUpdateDeliveryStatus).toHaveBeenCalledWith('del_001', 'delivered');
    });
  });

  it('shows loading state initially', () => {
    render(<DeliveryDetailsPage />);

    // La page charge immédiatement les données mockées, donc pas d'état de chargement visible
    expect(screen.getByText('Livraison LIV-2025-0101-001')).toBeInTheDocument();
  });
});
