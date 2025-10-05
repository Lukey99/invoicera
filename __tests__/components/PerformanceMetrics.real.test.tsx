import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PerformanceMetrics from '../../app/(app)/components/chart/PerformanceMetrics';
import { ChartDataPoint } from '../../app/(app)/types';

// Mock des données pour les tests
const mockChartData: ChartDataPoint[] = [
  {
    day: '1',
    amount: 1000,
    amountPrevious: 800,
    dailyAmount: 200,
    pastAmount: 1000,
    futureAmount: null,
    isCurrentTime: false,
    date: '2024-01-01T00:00:00.000Z',
    dayLabel: 'Lun',
    month: 'Jan'
  },
  {
    day: '2',
    amount: 1500,
    amountPrevious: 1200,
    dailyAmount: 500,
    pastAmount: 1500,
    futureAmount: null,
    isCurrentTime: true,
    date: '2024-01-02T00:00:00.000Z',
    dayLabel: 'Mar',
    month: 'Jan'
  },
  {
    day: '3',
    amount: 2000,
    amountPrevious: 1600,
    dailyAmount: 500,
    pastAmount: null,
    futureAmount: 2000,
    isCurrentTime: false,
    date: '2024-01-03T00:00:00.000Z',
    dayLabel: 'Mer',
    month: 'Jan'
  }
];

describe('PerformanceMetrics - Tests réels', () => {
  test('devrait se rendre avec des données', () => {
    render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    expect(screen.getByText('Total cumulé')).toBeInTheDocument();
    expect(screen.getByText('Moyenne/jour')).toBeInTheDocument();
    expect(screen.getByText('Aujourd\'hui')).toBeInTheDocument();
  });

  test('devrait calculer le total cumulé correctement', () => {
    render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    // Le total cumulé devrait être le montant du dernier élément
    expect(screen.getByText('2 000,00 €')).toBeInTheDocument();
  });

  test('devrait calculer la moyenne par jour correctement', () => {
    render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    // Moyenne = 2000 / 3 = 666.67, arrondi à 667
    expect(screen.getByText('667,00 €')).toBeInTheDocument();
  });

  test('devrait calculer le montant d\'aujourd\'hui correctement', () => {
    render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    // Aujourd'hui = 2000 - 1500 = 500
    expect(screen.getByText('500,00 €')).toBeInTheDocument();
  });

  test('devrait gérer les données vides', () => {
    render(<PerformanceMetrics chartData={[]} animationProgress={1} />);
    
    expect(screen.getAllByText('0,00 €')).toHaveLength(3);
  });

  test('devrait gérer une seule donnée', () => {
    const singleData = [mockChartData[0]];
    render(<PerformanceMetrics chartData={singleData} animationProgress={1} />);
    
    // Avec une seule donnée, aujourd'hui devrait être 0
    expect(screen.getAllByText('1 000,00 €')).toHaveLength(2); // Total et moyenne
    expect(screen.getByText('0,00 €')).toBeInTheDocument(); // Aujourd'hui
  });

  test('devrait appliquer l\'animation progress correctement', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={0.5} />);
    
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveStyle('opacity: 0.8'); // Math.max(0.5, 0.8) = 0.8
  });

  test('devrait appliquer l\'animation progress à 1', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveStyle('opacity: 1');
  });

  test('devrait appliquer l\'animation progress négative', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={-0.5} />);
    
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveStyle('opacity: 0.8'); // Math.max(-0.5, 0.8) = 0.8
  });

  test('devrait avoir les bonnes classes CSS', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass('bg-slate-50', 'dark:bg-slate-800/50', 'rounded-xl', 'p-4');
    
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveClass('grid', 'grid-cols-3', 'gap-4', 'transform', 'transition-all', 'duration-1000', 'delay-700');
  });

  test('devrait être responsive', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    // Vérifier que le composant a les classes responsives
    const gridElement = container.querySelector('.grid');
    expect(gridElement).toHaveClass('grid', 'grid-cols-3', 'gap-4');
  });

  test('devrait gérer les montants très petits', () => {
    const smallData: ChartDataPoint[] = [
      {
        day: '1',
        amount: 0.01,
        amountPrevious: 0.005,
        dailyAmount: 0.005,
        pastAmount: 0.01,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={smallData} animationProgress={1} />);
    
    expect(screen.getByText('0,01 €')).toBeInTheDocument();
  });

  test('devrait gérer les montants très grands', () => {
    const largeData: ChartDataPoint[] = [
      {
        day: '1',
        amount: 1000000,
        amountPrevious: 800000,
        dailyAmount: 200000,
        pastAmount: 1000000,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={largeData} animationProgress={1} />);
    
    expect(screen.getAllByText('1 000 000,00 €')).toHaveLength(2); // Total et moyenne
  });

  test('devrait gérer les données avec des montants décimaux', () => {
    const decimalData: ChartDataPoint[] = [
      {
        day: '1',
        amount: 1234.56,
        amountPrevious: 1000.12,
        dailyAmount: 234.44,
        pastAmount: 1234.56,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      },
      {
        day: '2',
        amount: 2469.12,
        amountPrevious: 2000.24,
        dailyAmount: 1234.56,
        pastAmount: 2469.12,
        futureAmount: null,
        isCurrentTime: true,
        date: '2024-01-02T00:00:00.000Z',
        dayLabel: 'Mar',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={decimalData} animationProgress={1} />);
    
    // Total cumulé
    expect(screen.getByText('2 469,12 €')).toBeInTheDocument();
    // Moyenne par jour (2469.12 / 2 = 1234.56, arrondi à 1235)
    expect(screen.getByText('1 235,00 €')).toBeInTheDocument();
    // Aujourd'hui (2469.12 - 1234.56 = 1234.56)
    expect(screen.getByText('1 235,00 €')).toBeInTheDocument();
  });

  test('devrait gérer les données avec des montants négatifs', () => {
    const negativeData: ChartDataPoint[] = [
      {
        day: '1',
        amount: -100,
        amountPrevious: -50,
        dailyAmount: -50,
        pastAmount: -100,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={negativeData} animationProgress={1} />);
    
    expect(screen.getAllByText('-100,00 €')).toHaveLength(2); // Total et moyenne
    expect(screen.getByText('0,00 €')).toBeInTheDocument(); // Aujourd'hui
  });

  test('devrait gérer les données avec des montants zéro', () => {
    const zeroData: ChartDataPoint[] = [
      {
        day: '1',
        amount: 0,
        amountPrevious: 0,
        dailyAmount: 0,
        pastAmount: 0,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={zeroData} animationProgress={1} />);
    
    expect(screen.getAllByText('0,00 €')).toHaveLength(3);
  });

  test('devrait avoir la structure HTML correcte', () => {
    const { container } = render(<PerformanceMetrics chartData={mockChartData} animationProgress={1} />);
    
    // Vérifier la structure du composant
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass('bg-slate-50', 'dark:bg-slate-800/50', 'rounded-xl', 'p-4');
    
    // Vérifier qu'il y a 3 métriques
    const metricCards = container.querySelectorAll('.text-center.p-4.bg-white');
    expect(metricCards).toHaveLength(3);
  });

  test('devrait gérer les données avec des valeurs très précises', () => {
    const preciseData: ChartDataPoint[] = [
      {
        day: '1',
        amount: 123.456789,
        amountPrevious: 100.123456,
        dailyAmount: 23.333333,
        pastAmount: 123.456789,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={preciseData} animationProgress={1} />);
    
    // Les montants devraient être formatés avec 2 décimales
    expect(screen.getByText('123,46 €')).toBeInTheDocument();
  });

  test('devrait gérer les données avec des valeurs infinies', () => {
    const infiniteData: ChartDataPoint[] = [
      {
        day: '1',
        amount: Infinity,
        amountPrevious: 100,
        dailyAmount: Infinity,
        pastAmount: Infinity,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={infiniteData} animationProgress={1} />);
    
    // Les valeurs infinies devraient être gérées par toLocaleString
    expect(screen.getAllByText('∞ €')).toHaveLength(2); // Total et moyenne
  });

  test('devrait gérer les données avec des valeurs NaN', () => {
    const nanData: ChartDataPoint[] = [
      {
        day: '1',
        amount: NaN,
        amountPrevious: 100,
        dailyAmount: NaN,
        pastAmount: NaN,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    render(<PerformanceMetrics chartData={nanData} animationProgress={1} />);
    
    // Les valeurs NaN devraient être gérées par toLocaleString
    expect(screen.getAllByText('NaN €')).toHaveLength(2); // Total et moyenne
  });
});
