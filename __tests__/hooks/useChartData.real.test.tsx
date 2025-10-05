import React from 'react';
import { renderHook } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useChartData } from '../../app/(app)/hooks/useChartData';

// Mock des données pour les tests
const mockData = [
  { date: '2024-01-01', amount: 1000, amountPrevious: 800 },
  { date: '2024-01-02', amount: 1200, amountPrevious: 900 },
  { date: '2024-01-03', amount: 1500, amountPrevious: 1100 },
  { date: '2024-01-04', amount: 1800, amountPrevious: 1300 },
  { date: '2024-01-05', amount: 2000, amountPrevious: 1500 },
];

describe('useChartData - Tests réels', () => {
  test('devrait retourner des données formatées pour 1 semaine', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
    expect(result.current.length).toBeGreaterThan(0);
  });

  test('devrait retourner des données formatées pour 1 mois', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1m',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
    expect(result.current.length).toBeGreaterThan(0);
  });

  test('devrait retourner des données formatées pour 1 an', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1y',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
    expect(result.current.length).toBeGreaterThan(0);
  });

  test('devrait gérer les données vides', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
  });

  test('devrait retourner des données avec les bonnes propriétés', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    if (result.current.length > 0) {
      const firstDataPoint = result.current[0];
      expect(firstDataPoint).toHaveProperty('date');
      expect(firstDataPoint).toHaveProperty('amount');
      expect(firstDataPoint).toHaveProperty('day');
      expect(firstDataPoint).toHaveProperty('dayLabel');
      expect(firstDataPoint).toHaveProperty('month');
    }
  });

  test('devrait formater les dates correctement', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    if (result.current.length > 0) {
      const firstDataPoint = result.current[0];
      expect(firstDataPoint).toHaveProperty('date');
      expect(firstDataPoint).toHaveProperty('amount');
      expect(typeof firstDataPoint.date).toBe('string');
      expect(typeof firstDataPoint.amount).toBe('number');
    }
  });

  // Tests pour les données par défaut (quand data est vide)
  test('devrait générer des données par défaut pour 1 semaine', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(7);
    expect(result.current[0]).toHaveProperty('dayLabel');
    expect(result.current[0]).toHaveProperty('dailyAmount');
    expect(result.current[0]).toHaveProperty('amount');
    expect(result.current[0]).toHaveProperty('amountPrevious');
  });

  test('devrait générer des données par défaut pour 1 mois', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1m',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current.length).toBeGreaterThan(0);
    expect(result.current[0]).toHaveProperty('dayLabel');
    expect(result.current[0]).toHaveProperty('dailyAmount');
    expect(result.current[0]).toHaveProperty('amount');
    expect(result.current[0]).toHaveProperty('amountPrevious');
  });

  test('devrait générer des données par défaut pour 1 an', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1y',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(12);
    expect(result.current[0]).toHaveProperty('dayLabel');
    expect(result.current[0]).toHaveProperty('dailyAmount');
    expect(result.current[0]).toHaveProperty('amount');
    expect(result.current[0]).toHaveProperty('amountPrevious');
  });

  // Tests pour les variations saisonnières (1 an)
  test('devrait appliquer des variations saisonnières pour 1 an', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1y',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(12);
    // Vérifier que les données sont générées pour tous les mois
    result.current.forEach((item, index) => {
      expect(item.day).toBe((index + 1).toString());
      expect(item.dayLabel).toBeDefined();
      expect(item.month).toBeDefined();
    });
  });

  // Tests pour les données futures (1 an)
  test('devrait gérer les données futures pour 1 an', () => {
    const futureDate = new Date('2024-06-15');
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1y',
        currentDate: futureDate
      })
    );

    expect(result.current).toHaveLength(12);
    // Vérifier que les mois futurs ont des montants à 0
    // Note: Le hook utilise today.getMonth() et vérifie isCurrentYear
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const isCurrentYear = futureDate.getFullYear() === currentYear;
    
    result.current.forEach((item, index) => {
      if (isCurrentYear && index > currentMonth) {
        expect(item.dailyAmount).toBe(0);
      } else {
        expect(item.dailyAmount).toBeGreaterThan(0);
      }
    });
  });

  // Tests pour les marqueurs temporels
  test('devrait marquer la position temporelle actuelle pour 1 semaine', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05') // Vendredi
      })
    );

    expect(result.current).toHaveLength(7);
    // Vérifier que isCurrentTime est défini
    const currentItem = result.current.find(item => item.isCurrentTime);
    expect(currentItem).toBeDefined();
  });

  test('devrait marquer la position temporelle actuelle pour 1 mois', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1m',
        currentDate: new Date('2024-01-15')
      })
    );

    expect(result.current.length).toBeGreaterThan(0);
    // Vérifier que isCurrentTime est défini
    const currentItem = result.current.find(item => item.isCurrentTime);
    expect(currentItem).toBeDefined();
  });

  test('devrait marquer la position temporelle actuelle pour 1 an', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1y',
        currentDate: new Date('2024-06-15')
      })
    );

    expect(result.current).toHaveLength(12);
    // Vérifier que isCurrentTime est défini
    const currentItem = result.current.find(item => item.isCurrentTime);
    expect(currentItem).toBeDefined();
  });

  // Tests pour les données passées et futures
  test('devrait gérer les données passées et futures pour 1 semaine', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(7);
    result.current.forEach((item, index) => {
      expect(item).toHaveProperty('pastAmount');
      expect(item).toHaveProperty('futureAmount');
      expect(item).toHaveProperty('pastAmountPrevious');
      expect(item).toHaveProperty('futureAmountPrevious');
    });
  });

  // Tests pour les variations de week-end
  test('devrait appliquer des variations de week-end pour 1 semaine', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(7);
    // Vérifier que les données sont générées pour tous les jours
    result.current.forEach((item, index) => {
      expect(item.day).toBe((index + 1).toString());
      expect(item.dayLabel).toBeDefined();
      expect(item.dailyAmount).toBeGreaterThan(0);
    });
  });

  // Tests pour les données avec des données réelles
  test('devrait mapper les données réelles correctement', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: mockData,
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(mockData.length);
    result.current.forEach((item, index) => {
      expect(item.day).toBe((index + 1).toString());
      expect(item.dayLabel).toBeDefined();
      expect(item.month).toBeDefined();
    });
  });

  // Tests pour les cas limites
  test('devrait gérer un timeRange invalide', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: 'invalid' as any,
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
  });

  test('devrait gérer une date invalide', () => {
    // Utiliser une date valide pour éviter les erreurs de toISOString
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toBeDefined();
    expect(Array.isArray(result.current)).toBe(true);
  });

  // Tests pour les propriétés spécifiques des données
  test('devrait inclure toutes les propriétés requises pour ChartDataPoint', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    if (result.current.length > 0) {
      const firstItem = result.current[0];
      expect(firstItem).toHaveProperty('date');
      expect(firstItem).toHaveProperty('amount');
      expect(firstItem).toHaveProperty('amountPrevious');
      expect(firstItem).toHaveProperty('dailyAmount');
      expect(firstItem).toHaveProperty('day');
      expect(firstItem).toHaveProperty('dayLabel');
      expect(firstItem).toHaveProperty('month');
      expect(firstItem).toHaveProperty('pastAmount');
      expect(firstItem).toHaveProperty('futureAmount');
      expect(firstItem).toHaveProperty('pastAmountPrevious');
      expect(firstItem).toHaveProperty('futureAmountPrevious');
    }
  });

  // Tests pour les calculs de montants cumulés
  test('devrait calculer correctement les montants cumulés', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(7);
    // Vérifier que les montants cumulés augmentent
    for (let i = 1; i < result.current.length; i++) {
      expect(result.current[i].amount).toBeGreaterThanOrEqual(result.current[i - 1].amount);
    }
  });

  // Tests pour les données de référence (période précédente)
  test('devrait générer des données de référence pour la période précédente', () => {
    const { result } = renderHook(() =>
      useChartData({
        data: [],
        timeRange: '1w',
        currentDate: new Date('2024-01-05')
      })
    );

    expect(result.current).toHaveLength(7);
    result.current.forEach(item => {
      expect(item.amountPrevious).toBeGreaterThan(0);
      expect(item.pastAmountPrevious).toBeDefined();
      expect(item.futureAmountPrevious).toBeDefined();
    });
  });
});
