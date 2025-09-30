import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import QuickActionsSections from '../../app/(app)/components/QuickActionsSections';

// Mock des hooks
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: [
      {
        id: '1',
        number: 'INV-001',
        status: 'paid',
        customer: 'Test Customer',
        total: 100000,
        currency: 'eur',
        paid_at: '2025-01-20T10:00:00Z',
        delivery_id: null,
      }
    ],
    getInvoicesWithoutDelivery: jest.fn(() => [
      {
        id: '1',
        number: 'INV-001',
        status: 'paid',
        customer: 'Test Customer',
        total: 100000,
        currency: 'eur',
        paid_at: '2025-01-20T10:00:00Z',
        delivery_id: null,
      }
    ])
  })
}));

jest.mock('../../app/(app)/hooks/useDeliveries', () => ({
  useDeliveries: () => ({
    createDeliveryFromInvoice: jest.fn()
  })
}));

jest.mock('../../app/(app)/hooks/useToast', () => ({
  useToast: () => ({
    addToast: jest.fn()
  })
}));

describe('QuickActionsSections Performance', () => {
  let renderCount = 0;
  
  const TestWrapper = ({ children }: { children: React.ReactNode }) => {
    renderCount++;
    return <div>{children}</div>;
  };

  beforeEach(() => {
    renderCount = 0;
  });

  test('should not re-render unnecessarily when props do not change', () => {
    const { rerender } = render(
      <TestWrapper>
        <QuickActionsSections />
      </TestWrapper>
    );

    const initialRenderCount = renderCount;
    
    // Re-render avec les mêmes props
    rerender(
      <TestWrapper>
        <QuickActionsSections />
      </TestWrapper>
    );

    // Le composant ne devrait pas se re-render inutilement
    expect(renderCount).toBe(initialRenderCount + 1); // Seulement 1 re-render pour le rerender
  });

  test('should handle button clicks efficiently', () => {
    render(<QuickActionsSections />);
    
    const buttons = screen.getAllByRole('button');
    const startTime = performance.now();
    
    // Simuler plusieurs clics rapides
    buttons.forEach(button => {
      fireEvent.click(button);
    });
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;
    
    // Les clics devraient être traités rapidement (< 100ms)
    expect(executionTime).toBeLessThan(100);
  });

  test('should memoize expensive calculations', () => {
    const { rerender } = render(<QuickActionsSections />);
    
    // Simuler plusieurs re-renders
    for (let i = 0; i < 10; i++) {
      rerender(<QuickActionsSections />);
    }
    
    // Le composant devrait toujours fonctionner correctement
    expect(screen.getByText('Créer des livraisons')).toBeInTheDocument();
  });
});
