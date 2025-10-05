import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

describe('RevenueChart - Tests robustes pour 100% couverture', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Tests de base', () => {
    test('devrait rendre le composant sans erreur', () => {
      render(<RevenueChart data={mockData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait rendre avec des données vides', () => {
      render(<RevenueChart data={[]} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait accepter une className personnalisée', () => {
      const { container } = render(<RevenueChart data={mockData} className="custom-class" />);
      
      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Tests de navigation', () => {
    test('devrait afficher les boutons de navigation', () => {
      render(<RevenueChart data={mockData} />);
      
      const prevButton = screen.getByTitle('Période précédente');
      expect(prevButton).toBeInTheDocument();
      
      // Le bouton suivant peut avoir différents titres selon l'état
      const nextButton = screen.queryByTitle('Période suivante') || screen.queryByTitle('Impossible d\'aller dans le futur');
      expect(nextButton).toBeInTheDocument();
    });

    test('devrait gérer le clic sur le bouton précédent', () => {
      render(<RevenueChart data={mockData} />);
      
      const prevButton = screen.getByTitle('Période précédente');
      fireEvent.click(prevButton);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait gérer le clic sur le bouton suivant quand disponible', () => {
      render(<RevenueChart data={mockData} />);
      
      const nextButton = screen.queryByTitle('Période suivante');
      if (nextButton) {
        fireEvent.click(nextButton);
        expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
      }
    });
  });

  describe('Tests de timeRange', () => {
    test('devrait afficher les boutons de timeRange', () => {
      render(<RevenueChart data={mockData} />);
      
      expect(screen.getByText('1S')).toBeInTheDocument();
      expect(screen.getByText('1M')).toBeInTheDocument();
      expect(screen.getByText('1A')).toBeInTheDocument();
    });

    test('devrait changer le timeRange quand on clique sur un bouton', () => {
      render(<RevenueChart data={mockData} />);
      
      const weekButton = screen.getByText('1S');
      const monthButton = screen.getByText('1M');
      const yearButton = screen.getByText('1A');
      
      // Tester le changement vers semaine
      fireEvent.click(weekButton);
      expect(screen.getByText('1S')).toBeInTheDocument();
      
      // Tester le changement vers mois
      fireEvent.click(monthButton);
      expect(screen.getByText('1M')).toBeInTheDocument();
      
      // Tester le changement vers année
      fireEvent.click(yearButton);
      expect(screen.getByText('1A')).toBeInTheDocument();
    });
  });

  describe('Tests de datepicker', () => {
    test('devrait afficher le bouton de sélection de date', () => {
      render(<RevenueChart data={mockData} />);
      
      const dateButton = screen.getByText(/Sélectionner/);
      expect(dateButton).toBeInTheDocument();
    });

    test('devrait ouvrir le datepicker pour les mois', () => {
      render(<RevenueChart data={mockData} />);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      expect(screen.getAllByText('Sélectionner un mois')).toHaveLength(2);
    });

    test('devrait ouvrir le datepicker pour les semaines', () => {
      render(<RevenueChart data={mockData} />);
      
      // Changer vers la vue semaine
      const weekButton = screen.getByText('1S');
      fireEvent.click(weekButton);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      expect(screen.getAllByText('Sélectionner une semaine')).toHaveLength(2);
    });

    test('devrait ouvrir le datepicker pour les années', () => {
      render(<RevenueChart data={mockData} />);
      
      // Changer vers la vue année
      const yearButton = screen.getByText('1A');
      fireEvent.click(yearButton);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      expect(screen.getAllByText('Sélectionner une année')).toHaveLength(2);
    });

    test('devrait fermer le datepicker quand on clique à l\'extérieur', () => {
      render(<RevenueChart data={mockData} />);
      
      const dateButton = screen.getByText(/Sélectionner/);
      fireEvent.click(dateButton);
      
      // Cliquer à l'extérieur
      fireEvent.mouseDown(document.body);
      
      // Le datepicker devrait se fermer
      expect(screen.getAllByText('Sélectionner un mois')).toHaveLength(1);
    });
  });

  describe('Tests d\'animations', () => {
    test('devrait tester l\'état de chargement', async () => {
      render(<RevenueChart data={mockData} />);
      
      // Attendre que l'animation se termine
      await waitFor(() => {
        expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    test('devrait tester l\'animation du graphique', async () => {
      render(<RevenueChart data={mockData} />);
      
      // Attendre que l'animation se termine
      await waitFor(() => {
        const chartElement = screen.getByRole('img');
        expect(chartElement).toHaveStyle('opacity: 1');
      }, { timeout: 3000 });
    });
  });

  describe('Tests de données et calculs', () => {
    test('devrait afficher le montant correct', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le montant affiché devrait correspondre au dernier élément
      expect(screen.getByText('2 000,00 €')).toBeInTheDocument();
    });

    test('devrait afficher le pourcentage de changement', () => {
      render(<RevenueChart data={mockData} />);
      
      // Le pourcentage de changement devrait être affiché
      expect(screen.getByText(/vs mois dernier/)).toBeInTheDocument();
    });

    test('devrait gérer les données avec amountPrevious undefined', () => {
      const dataWithoutPrevious = [
        { date: '2024-01-01', amount: 1000 },
        { date: '2024-01-02', amount: 1200 },
      ];
      
      render(<RevenueChart data={dataWithoutPrevious} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait gérer les données avec des valeurs nulles', () => {
      const nullData = [
        { date: '2024-01-01', amount: 0, amountPrevious: 0 },
        { date: '2024-01-02', amount: 0, amountPrevious: 0 },
      ];
      
      render(<RevenueChart data={nullData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });
  });

  describe('Tests d\'accessibilité', () => {
    test('devrait avoir les attributs d\'accessibilité corrects', () => {
      render(<RevenueChart data={mockData} />);
      
      const chart = screen.getByRole('img');
      expect(chart).toHaveAttribute('aria-label');
    });

    test('devrait avoir la structure HTML correcte', () => {
      const { container } = render(<RevenueChart data={mockData} />);
      
      expect(container.querySelector('.relative.group')).toBeInTheDocument();
      expect(container.querySelector('h3')).toBeInTheDocument();
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('Tests de responsive design', () => {
    test('devrait avoir les classes CSS responsives', () => {
      const { container } = render(<RevenueChart data={mockData} />);
      
      const mainContainer = container.firstChild as HTMLElement;
      expect(mainContainer).toHaveClass('relative', 'group');
    });

    test('devrait avoir les dimensions correctes du graphique', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      expect(chartContainer).toHaveClass('h-80', 'w-full');
    });
  });

  describe('Tests d\'interactions', () => {
    test('devrait gérer les événements de survol', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.mouseMove(chartContainer);
      fireEvent.mouseLeave(chartContainer);
      
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait gérer les événements de clic', () => {
      render(<RevenueChart data={mockData} />);
      
      const chartContainer = screen.getByRole('img');
      fireEvent.click(chartContainer);
      
      expect(chartContainer).toBeInTheDocument();
    });
  });

  describe('Tests de cas limites', () => {
    test('devrait gérer les données très grandes', () => {
      const largeData = [
        { date: '2024-01-01', amount: Number.MAX_SAFE_INTEGER, amountPrevious: Number.MAX_SAFE_INTEGER - 1000 },
      ];
      
      render(<RevenueChart data={largeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait gérer les données très petites', () => {
      const smallData = [
        { date: '2024-01-01', amount: 0.01, amountPrevious: 0.005 },
      ];
      
      render(<RevenueChart data={smallData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });

    test('devrait gérer les montants négatifs', () => {
      const negativeData = [
        { date: '2024-01-01', amount: -1000, amountPrevious: -800 },
      ];
      
      render(<RevenueChart data={negativeData} />);
      
      expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    });
  });

  describe('Tests de couverture des branches', () => {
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
});
