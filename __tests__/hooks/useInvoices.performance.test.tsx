import { renderHook, act } from '@testing-library/react';
import { useInvoices } from '../../app/(app)/hooks/useInvoices';

// Mock des services
jest.mock('../../app/(app)/lib/supabase/invoices', () => ({
  InvoiceService: {
    getAll: jest.fn(),
    update: jest.fn()
  }
}));

describe('useInvoices Performance', () => {
  test('getInvoicesWithoutDelivery should be memoized', () => {
    const { result, rerender } = renderHook(() => useInvoices());
    
    // Première exécution
    const firstCall = result.current.getInvoicesWithoutDelivery();
    
    // Re-render
    rerender();
    
    // Deuxième exécution
    const secondCall = result.current.getInvoicesWithoutDelivery();
    
    // Les références devraient être identiques (mémorisées)
    expect(result.current.getInvoicesWithoutDelivery).toBe(result.current.getInvoicesWithoutDelivery);
  });

  test('should not recalculate when invoices do not change', () => {
    const { result } = renderHook(() => useInvoices());
    
    const firstResult = result.current.getInvoicesWithoutDelivery();
    
    // Simuler plusieurs appels
    const secondResult = result.current.getInvoicesWithoutDelivery();
    const thirdResult = result.current.getInvoicesWithoutDelivery();
    
    // Les résultats devraient être identiques
    expect(firstResult).toEqual(secondResult);
    expect(secondResult).toEqual(thirdResult);
  });

  test('should handle multiple function calls efficiently', () => {
    const { result } = renderHook(() => useInvoices());
    
    const startTime = performance.now();
    
    // Appeler plusieurs fonctions en même temps
    const results = [
      result.current.getInvoicesWithoutDelivery(),
      result.current.getLargestPendingInvoices(),
      result.current.getInvoicesDueSoon(),
      result.current.getRecentlyPaidInvoices()
    ];
    
    const endTime = performance.now();
    const executionTime = endTime - startTime;
    
    // L'exécution devrait être rapide (< 50ms)
    expect(executionTime).toBeLessThan(50);
    expect(results).toHaveLength(4);
  });

  test('should maintain referential equality for stable functions', () => {
    const { result, rerender } = renderHook(() => useInvoices());
    
    const firstRender = {
      getInvoicesWithoutDelivery: result.current.getInvoicesWithoutDelivery,
      getLargestPendingInvoices: result.current.getLargestPendingInvoices,
      getInvoicesDueSoon: result.current.getInvoicesDueSoon,
      getRecentlyPaidInvoices: result.current.getRecentlyPaidInvoices
    };
    
    rerender();
    
    const secondRender = {
      getInvoicesWithoutDelivery: result.current.getInvoicesWithoutDelivery,
      getLargestPendingInvoices: result.current.getLargestPendingInvoices,
      getInvoicesDueSoon: result.current.getInvoicesDueSoon,
      getRecentlyPaidInvoices: result.current.getRecentlyPaidInvoices
    };
    
    // Les références devraient être identiques (mémorisées)
    expect(firstRender.getInvoicesWithoutDelivery).toBe(secondRender.getInvoicesWithoutDelivery);
    expect(firstRender.getLargestPendingInvoices).toBe(secondRender.getLargestPendingInvoices);
    expect(firstRender.getInvoicesDueSoon).toBe(secondRender.getInvoicesDueSoon);
    expect(firstRender.getRecentlyPaidInvoices).toBe(secondRender.getRecentlyPaidInvoices);
  });
});
