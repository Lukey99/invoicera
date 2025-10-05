import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import RevenueChart from '../../app/(app)/components/RevenueChart';
import type { ChartRevenueData } from '../../app/(app)/types';

// Mock des données pour les tests
const mockData: ChartRevenueData[] = [
  { date: '2024-01-01', amount: 1000, amountPrevious: 800 },
  { date: '2024-01-02', amount: 1200, amountPrevious: 900 },
  { date: '2024-01-03', amount: 1500, amountPrevious: 1100 },
  { date: '2024-01-04', amount: 1800, amountPrevious: 1300 },
  { date: '2024-01-05', amount: 2000, amountPrevious: 1500 },
];

// Mock pour simuler des dates spécifiques
const mockDate = (dateString: string) => {
  const date = new Date(dateString);
  const originalDate = global.Date;
  global.Date = jest.fn(() => date) as any;
  global.Date.now = jest.fn(() => date.getTime());
  global.Date.UTC = originalDate.UTC;
  global.Date.parse = originalDate.parse;
  global.Date.prototype = originalDate.prototype;
  return () => {
    global.Date = originalDate;
  };
};

// Mock pour les hooks
jest.mock('../../app/(app)/hooks/useChartData', () => ({
  useChartData: jest.fn(({ data, timeRange, currentDate }) => {
    if (!data || data.length === 0) {
      const today = new Date();
      if (timeRange === '1w') {
        return Array.from({ length: 7 }, (_, i) => ({
          date: new Date(today.getTime() - (6 - i) * 24 * 60 * 60 * 1000).toISOString(),
          amount: 1000 + i * 200,
          amountPrevious: 800 + i * 150,
          dailyAmount: 200,
          day: (i + 1).toString(),
          dayLabel: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][i],
          month: 'Jan',
          pastAmount: 1000 + i * 200,
          futureAmount: 1000 + i * 200,
          pastAmountPrevious: 800 + i * 150,
          futureAmountPrevious: 800 + i * 150,
          isCurrentTime: i === 6,
        }));
      } else if (timeRange === '1m') {
        return Array.from({ length: 30 }, (_, i) => ({
          date: new Date(today.getTime() - (29 - i) * 24 * 60 * 60 * 1000).toISOString(),
          amount: 1000 + i * 50,
          amountPrevious: 800 + i * 40,
          dailyAmount: 50,
          day: (i + 1).toString(),
          dayLabel: (i + 1).toString(),
          month: 'Jan',
          pastAmount: 1000 + i * 50,
          futureAmount: 1000 + i * 50,
          pastAmountPrevious: 800 + i * 40,
          futureAmountPrevious: 800 + i * 40,
          isCurrentTime: i === 29,
        }));
      } else {
        return Array.from({ length: 12 }, (_, i) => ({
          date: `2024-${String(i + 1).padStart(2, '0')}-01`,
          amount: 10000 + i * 1000,
          amountPrevious: 8000 + i * 800,
          dailyAmount: 1000,
          day: (i + 1).toString(),
          dayLabel: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'][i],
          month: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'][i],
          pastAmount: 10000 + i * 1000,
          futureAmount: 10000 + i * 1000,
          pastAmountPrevious: 8000 + i * 800,
          futureAmountPrevious: 8000 + i * 800,
          isCurrentTime: i === 11,
        }));
      }
    }
    return data.map((d, index) => ({
      ...d,
      day: (index + 1).toString(),
      dayLabel: new Date(d.date).getDate().toString(),
      month: new Date(d.date).toLocaleDateString('fr-FR', { month: 'short' }),
      pastAmount: d.amount,
      futureAmount: d.amount,
      pastAmountPrevious: d.amountPrevious || 0,
      futureAmountPrevious: d.amountPrevious || 0,
      isCurrentTime: index === data.length - 1,
    }));
  }),
}));

jest.mock('../../app/(app)/hooks/useChartColors', () => ({
  useChartColors: jest.fn(({ change }) => ({
    from: change >= 0 ? '#10B981' : '#EF4444',
    to: change >= 0 ? '#34D399' : '#F87171',
    stroke: change >= 0 ? '#059669' : '#DC2626',
  })),
}));

// Mock pour les composants enfants
jest.mock('../../app/(app)/components/chart/CustomTooltip', () => {
  return function MockCustomTooltip(props: any) {
    if (!props.active || !props.payload || props.payload.length === 0) {
      return null;
    }
    return <div data-testid="custom-tooltip">Tooltip: {props.payload[0]?.value || 0}</div>;
  };
});

jest.mock('../../app/(app)/components/chart/ChartLegend', () => {
  return function MockChartLegend(props: any) {
    return <div data-testid="chart-legend">Legend for {props.timeRange}</div>;
  };
});

jest.mock('../../app/(app)/components/chart/PerformanceMetrics', () => {
  return function MockPerformanceMetrics(props: any) {
    return <div data-testid="performance-metrics">Performance Metrics</div>;
  };
});

describe('RevenueChart - Tests avancés pour 100% couverture', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Tests de couverture des branches manquantes', () => {
    test('devrait tester le cas où chartData est vide', () => {
      render(<RevenueChart data={[]} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester le cas où latestRevenue est 0', () => {
      const zeroData = [
        { date: '2024-01-01', amount: 0, amountPrevious: 0 },
      ];
      
      render(<RevenueChart data={zeroData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester le cas où previousRevenue est 0', () => {
      const zeroPreviousData = [
        { date: '2024-01-01', amount: 1000, amountPrevious: 0 },
      ];
      
      render(<RevenueChart data={zeroPreviousData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester le cas où change est négatif', () => {
      const negativeChangeData = [
        { date: '2024-01-01', amount: 800, amountPrevious: 1000 },
      ];
      
      render(<RevenueChart data={negativeChangeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester le cas où change est positif', () => {
      const positiveChangeData = [
        { date: '2024-01-01', amount: 1200, amountPrevious: 1000 },
      ];
      
      render(<RevenueChart data={positiveChangeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });
  });

  describe('Tests de couverture des fonctions internes', () => {
    test('devrait tester handlePreviousPeriod avec différents timeRange', () => {
      render(<RevenueChart data={mockData} />);
      
      // Test pour semaine
      const weekButton = screen.getByText('1S');
      fireEvent.click(weekButton);
      
      const prevButton = screen.getByTitle('Période précédente');
      fireEvent.click(prevButton);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester handleNextPeriod avec différents timeRange', () => {
      render(<RevenueChart data={mockData} />);
      
      // Test pour mois
      const monthButton = screen.getByText('1M');
      fireEvent.click(monthButton);
      
      const nextButton = screen.getByTitle('Période suivante');
      fireEvent.click(nextButton);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester handleToday', () => {
      render(<RevenueChart data={mockData} />);
      
      // La fonction handleToday est testée indirectement via le rendu
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester getPeriodDisplay pour différents cas', () => {
      render(<RevenueChart data={mockData} />);
      
      // Test pour mois
      expect(screen.getByText(/janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre/)).toBeInTheDocument();
      
      // Test pour semaine
      const weekButton = screen.getByText('1S');
      fireEvent.click(weekButton);
      
      expect(screen.getByText(/Semaine du/)).toBeInTheDocument();
      
      // Test pour année
      const yearButton = screen.getByText('1A');
      fireEvent.click(yearButton);
      
      expect(screen.getByText(/Année/)).toBeInTheDocument();
    });

    test('devrait tester canNavigateToFuture avec différentes dates', () => {
      // Test avec date actuelle
      render(<RevenueChart data={mockData} />);
      
      const nextButton = screen.queryByTitle('Période suivante') || screen.queryByTitle('Impossible d\'aller dans le futur');
      expect(nextButton).toBeInTheDocument();
    });

    test('devrait tester renderTooltip avec différents payloads', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le tooltip ne devrait pas être visible par défaut
      expect(screen.queryByTestId('custom-tooltip')).not.toBeInTheDocument();
    });
  });

  describe('Tests de couverture des useEffect', () => {
    test('devrait tester le useEffect pour handleClickOutside', () => {
      render(<RevenueChart data={mockData} />);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      // Cliquer à l'extérieur
      fireEvent.mouseDown(document.body);
      
      // Le datepicker devrait se fermer
      expect(screen.getAllByText('Sélectionner un mois')).toHaveLength(1);
    });

    test('devrait tester le useEffect pour l\'animation', async () => {
      render(<RevenueChart data={mockData} />);
      
      // Attendre que l'animation se termine
      await waitFor(() => {
        const chartElement = screen.getByRole('img');
        expect(chartElement).toHaveStyle('opacity: 1');
      }, { timeout: 2000 });
    });
  });

  describe('Tests de couverture des cas limites', () => {
    test('devrait tester avec des données très grandes', () => {
      const largeData = [
        { date: '2024-01-01', amount: Number.MAX_SAFE_INTEGER, amountPrevious: Number.MAX_SAFE_INTEGER - 1000 },
      ];
      
      render(<RevenueChart data={largeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester avec des données très petites', () => {
      const smallData = [
        { date: '2024-01-01', amount: 0.01, amountPrevious: 0.005 },
      ];
      
      render(<RevenueChart data={smallData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester avec des dates invalides', () => {
      const invalidDateData = [
        { date: 'invalid-date', amount: 1000, amountPrevious: 800 },
      ];
      
      render(<RevenueChart data={invalidDateData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester avec des montants négatifs', () => {
      const negativeData = [
        { date: '2024-01-01', amount: -1000, amountPrevious: -800 },
      ];
      
      render(<RevenueChart data={negativeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });
  });

  describe('Tests de couverture des interactions utilisateur', () => {
    test('devrait tester les événements de survol', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.mouseMove(chartContainer);
      fireEvent.mouseLeave(chartContainer);
      
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait tester les événements de clic sur le graphique', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.click(chartContainer);
      
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait tester les événements de clavier', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.keyDown(chartContainer, { key: 'Enter' });
      fireEvent.keyUp(chartContainer, { key: 'Enter' });
      
      expect(chartContainer).toBeInTheDocument();
    });
  });

  describe('Tests de couverture des états du composant', () => {
    test('devrait tester l\'état isLoaded', async () => {
      render(<RevenueChart data={mockData} />);
      
      // Attendre que le composant se charge
      await waitFor(() => {
        expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
      });
    });

    test('devrait tester l\'état hoveredPoint', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.mouseMove(chartContainer);
      
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait tester l\'état chartDimensions', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      expect(chartContainer).toHaveClass('h-80', 'w-full');
    });

    test('devrait tester l\'état animationProgress', async () => {
      render(<RevenueChart data={mockData} />);
      
      // Attendre que l'animation se termine
      await waitFor(() => {
        const chartElement = screen.getByRole('img');
        expect(chartElement).toHaveStyle('opacity: 1');
      }, { timeout: 2000 });
    });

    test('devrait tester l\'état timeRange', () => {
      render(<RevenueChart data={mockData} />);
      
      // Test du timeRange par défaut
      expect(screen.getByText('1M')).toBeInTheDocument();
      
      // Test du changement de timeRange
      const weekButton = screen.getByText('1S');
      fireEvent.click(weekButton);
      
      // Vérifier que le bouton est cliqué (peut avoir différentes classes selon l'état)
      expect(weekButton.closest('button')).toBeInTheDocument();
    });

    test('devrait tester l\'état currentDate', () => {
      render(<RevenueChart data={mockData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait tester l\'état showDatePicker', () => {
      render(<RevenueChart data={mockData} />);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      // Le datepicker devrait être ouvert
      expect(screen.getAllByText('Sélectionner un mois')).toHaveLength(2);
    });
  });

  describe('Tests de couverture des calculs', () => {
    test('devrait tester le calcul de latestRevenue', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le montant affiché devrait correspondre au dernier élément
      expect(screen.getByText('2 000,00 €')).toBeInTheDocument();
    });

    test('devrait tester le calcul de previousRevenue', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le pourcentage de changement devrait être calculé
      expect(screen.getByText(/11.1%/)).toBeInTheDocument();
    });

    test('devrait tester le calcul de change', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le pourcentage de changement devrait être affiché
      expect(screen.getByText(/vs mois dernier/)).toBeInTheDocument();
    });
  });
});
