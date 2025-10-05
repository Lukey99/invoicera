import React from 'react';
import { renderHook } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useChartColors } from '../../app/(app)/hooks/useChartColors';

describe('useChartColors - Tests réels', () => {
  test('devrait retourner des couleurs par défaut', () => {
    const { result } = renderHook(() => useChartColors({ change: 0 }));

    expect(result.current).toBeDefined();
    expect(result.current).toHaveProperty('from');
    expect(result.current).toHaveProperty('to');
    expect(result.current).toHaveProperty('stroke');
  });

  test('devrait retourner des couleurs pour un changement positif', () => {
    const { result } = renderHook(() => useChartColors({ change: 10 }));

    expect(result.current).toBeDefined();
    expect(result.current.from).toBe('#10B981');
    expect(result.current.to).toBe('#34D399');
    expect(result.current.stroke).toBe('#059669');
  });

  test('devrait retourner des couleurs pour un changement négatif', () => {
    const { result } = renderHook(() => useChartColors({ change: -5 }));

    expect(result.current).toBeDefined();
    expect(result.current.from).toBe('#EF4444');
    expect(result.current.to).toBe('#F87171');
    expect(result.current.stroke).toBe('#DC2626');
  });

  test('devrait retourner des couleurs valides', () => {
    const { result } = renderHook(() => useChartColors({ change: 0 }));

    // Vérifier que les couleurs sont des chaînes valides
    expect(typeof result.current.from).toBe('string');
    expect(typeof result.current.to).toBe('string');
    expect(typeof result.current.stroke).toBe('string');

    // Vérifier que les couleurs commencent par #
    expect(result.current.from).toMatch(/^#/);
    expect(result.current.to).toMatch(/^#/);
    expect(result.current.stroke).toMatch(/^#/);
  });

  test('devrait être stable entre les re-renders', () => {
    const { result, rerender } = renderHook(() => useChartColors({ change: 5 }));

    const firstResult = result.current;
    rerender();
    const secondResult = result.current;

    expect(firstResult).toEqual(secondResult);
  });

  test('devrait changer les couleurs selon le changement', () => {
    const { result, rerender } = renderHook(
      ({ change }) => useChartColors({ change }),
      { initialProps: { change: 5 } }
    );

    const positiveResult = result.current;
    expect(positiveResult.from).toBe('#10B981');

    rerender({ change: -5 });
    const negativeResult = result.current;
    expect(negativeResult.from).toBe('#EF4444');
  });
});
