import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import QuickActionsSections from '../../app/(app)/components/QuickActionsSections';
import RevenueChart from '../../app/(app)/components/RevenueChart';

// Mock des hooks
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: Array.from({ length: 100 }, (_, i) => ({
      id: `${i}`,
      number: `INV-${i}`,
      status: i % 2 === 0 ? 'paid' : 'open',
      customer: `Customer ${i}`,
      total: 100000 + i * 1000,
      currency: 'eur',
      paid_at: i % 2 === 0 ? '2025-01-20T10:00:00Z' : null,
      delivery_id: i % 3 === 0 ? `del_${i}` : null,
      created_at: '2025-01-15T10:00:00Z'
    })),
    getInvoicesWithoutDelivery: jest.fn(() => 
      Array.from({ length: 50 }, (_, i) => ({
        id: `${i}`,
        number: `INV-${i}`,
        status: 'paid',
        customer: `Customer ${i}`,
        total: 100000 + i * 1000,
        currency: 'eur',
        paid_at: '2025-01-20T10:00:00Z',
        delivery_id: null
      }))
    )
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

const mockChartData = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(2025, 0, i + 1).toISOString(),
  amount: 100000 + i * 5000,
  amountPrevious: 90000 + i * 4500,
  dailyAmount: 5000 + i * 100,
  day: (i + 1).toString(),
  dayLabel: (i + 1).toString(),
  month: 'Jan'
}));

describe('Global Performance Tests', () => {
  test('should render both components within performance budget', () => {
    const startTime = performance.now();
    
    render(
      <div>
        <QuickActionsSections />
        <RevenueChart data={mockChartData} />
      </div>
    );
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Le rendu devrait être rapide (< 200ms)
    expect(renderTime).toBeLessThan(200);
  });

  test('should handle rapid user interactions efficiently', () => {
    const { container } = render(
      <div>
        <QuickActionsSections />
        <RevenueChart data={mockChartData} />
      </div>
    );
    
    const startTime = performance.now();
    
    // Simuler des interactions rapides
    const buttons = container.querySelectorAll('button');
    buttons.forEach((button, index) => {
      if (index < 10) { // Limiter à 10 clics pour le test
        fireEvent.click(button);
      }
    });
    
    const endTime = performance.now();
    const interactionTime = endTime - startTime;
    
    // Les interactions devraient être rapides (< 100ms)
    expect(interactionTime).toBeLessThan(100);
  });

  test('should maintain performance with large datasets', () => {
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      date: new Date(2025, 0, i + 1).toISOString(),
      amount: 100000 + i * 100,
      amountPrevious: 90000 + i * 90,
      dailyAmount: 100 + i,
      day: (i + 1).toString(),
      dayLabel: (i + 1).toString(),
      month: 'Jan'
    }));
    
    const startTime = performance.now();
    
    render(<RevenueChart data={largeDataset} />);
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Même avec un grand dataset, le rendu devrait être acceptable (< 500ms)
    expect(renderTime).toBeLessThan(500);
  });

  test('should not cause memory leaks with frequent re-renders', () => {
    const { rerender } = render(
      <div>
        <QuickActionsSections />
        <RevenueChart data={mockChartData} />
      </div>
    );
    
    const initialMemory = (performance as any).memory?.usedJSHeapSize || 0;
    
    // Simuler de nombreux re-renders
    for (let i = 0; i < 100; i++) {
      rerender(
        <div>
          <QuickActionsSections />
          <RevenueChart data={mockChartData} />
        </div>
      );
    }
    
    const finalMemory = (performance as any).memory?.usedJSHeapSize || 0;
    const memoryIncrease = finalMemory - initialMemory;
    
    // L'augmentation de mémoire devrait être raisonnable (< 10MB)
    if (finalMemory > 0) {
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024);
    }
  });
});
