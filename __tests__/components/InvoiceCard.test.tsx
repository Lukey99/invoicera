import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { InvoiceCard } from '../../app/(app)/components/QuickActionsSections';

// Mock des fonctions utilitaires
const mockFormatCurrency = jest.fn((amount: number) => `€${(amount / 100).toFixed(2)}`);
const mockFormatDate = jest.fn((date: string) => '20 Jan 2025');

const mockInvoice = {
  id: '1',
  number: 'INV-001',
  customer: 'Test Customer',
  total: 100000,
  currency: 'eur',
  paid_at: '2025-01-20T10:00:00Z',
  created_at: '2025-01-15T10:00:00Z'
};

describe('InvoiceCard Component', () => {
  const mockOnAction = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render delivery variant correctly', () => {
    render(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Créer livraison"
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="delivery"
      />
    );

    expect(screen.getByText('INV-001')).toBeInTheDocument();
    expect(screen.getByText('Test Customer')).toBeInTheDocument();
    expect(screen.getByText('Créer livraison')).toBeInTheDocument();
    expect(mockFormatCurrency).toHaveBeenCalledWith(100000, 'eur');
  });

  test('should render reminder variant correctly', () => {
    render(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Envoyer rappel"
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="reminder"
      />
    );

    expect(screen.getByText('Envoyer rappel')).toBeInTheDocument();
    expect(screen.getByText(/En retard de/)).toBeInTheDocument();
  });

  test('should call onAction when button is clicked', () => {
    render(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Test Action"
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="delivery"
      />
    );

    const button = screen.getByText('Test Action');
    fireEvent.click(button);

    expect(mockOnAction).toHaveBeenCalledWith('1');
  });

  test('should show loading state correctly', () => {
    render(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Test Action"
        actionLoading={true}
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="delivery"
      />
    );

    expect(screen.getByText('Création...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  test('should be memoized and not re-render unnecessarily', () => {
    const { rerender } = render(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Test Action"
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="delivery"
      />
    );

    const initialRenderCount = mockFormatCurrency.mock.calls.length;
    
    // Re-render avec les mêmes props
    rerender(
      <InvoiceCard
        invoice={mockInvoice}
        onAction={mockOnAction}
        actionLabel="Test Action"
        formatCurrency={mockFormatCurrency}
        formatDate={mockFormatDate}
        variant="delivery"
      />
    );

    // Les fonctions ne devraient pas être appelées à nouveau
    expect(mockFormatCurrency.mock.calls.length).toBe(initialRenderCount);
  });
});
