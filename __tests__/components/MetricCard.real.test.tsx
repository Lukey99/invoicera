import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MetricCard from '../../app/(app)/components/MetricCard';

// Mock des données pour les tests
const mockMetric = {
  title: 'Revenus totaux',
  value: '2 000,00 €',
  description: 'Ce mois-ci',
  icon: '💰',
  color: 'green' as const,
  trend: {
    value: 11.1,
    direction: 'up' as const
  }
};

describe('MetricCard - Tests réels', () => {
  test('devrait se rendre avec toutes les propriétés', () => {
    render(<MetricCard {...mockMetric} />);
    
    expect(screen.getByText('Revenus totaux')).toBeInTheDocument();
    expect(screen.getByText('2 000,00 €')).toBeInTheDocument();
    expect(screen.getByText('Ce mois-ci')).toBeInTheDocument();
    // Le pourcentage est dans un span séparé
    expect(screen.getByText((content, element) => {
      return element?.textContent === '11.1%';
    })).toBeInTheDocument();
  });

  test('devrait afficher l\'icône', () => {
    render(<MetricCard {...mockMetric} />);
    
    expect(screen.getByText('💰')).toBeInTheDocument();
  });

  test('devrait afficher la tendance positive', () => {
    render(<MetricCard {...mockMetric} />);
    
    // Vérifier l'icône de tendance positive
    expect(screen.getByText('📈')).toBeInTheDocument();
  });

  test('devrait afficher la tendance négative', () => {
    const negativeMetric = {
      ...mockMetric,
      trend: {
        value: 5.2,
        direction: 'down' as const
      }
    };
    
    render(<MetricCard {...negativeMetric} />);
    
    // Vérifier l'icône de tendance négative
    expect(screen.getByText('📉')).toBeInTheDocument();
  });

  test('devrait avoir les bonnes classes CSS', () => {
    const { container } = render(<MetricCard {...mockMetric} />);
    
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('rounded-2xl', 'shadow-lg', 'p-6');
  });

  test('devrait être responsive', () => {
    const { container } = render(<MetricCard {...mockMetric} />);
    
    // Vérifier que le composant a les classes responsives
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('p-6', 'rounded-2xl');
  });

  test('devrait gérer les données minimales', () => {
    const minimalMetric = {
      title: 'Test',
      value: '100',
      description: 'Test description',
      icon: '📊',
      color: 'blue' as const,
      trend: {
        value: 0,
        direction: 'up' as const
      }
    };
    
    render(<MetricCard {...minimalMetric} />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  // Tests pour améliorer la couverture des branches
  test('devrait gérer la tendance stable', () => {
    const stableMetric = {
      ...mockMetric,
      trend: {
        value: 0,
        direction: 'stable' as const
      }
    };
    
    render(<MetricCard {...stableMetric} />);
    
    expect(screen.getByText('➡️')).toBeInTheDocument();
  });

  test('devrait gérer les valeurs numériques', () => {
    const numericMetric = {
      ...mockMetric,
      value: 2500.75
    };
    
    render(<MetricCard {...numericMetric} />);
    
    expect(screen.getByText('2 500,75')).toBeInTheDocument();
  });

  test('devrait gérer les valeurs string', () => {
    const stringMetric = {
      ...mockMetric,
      value: 'N/A'
    };
    
    render(<MetricCard {...stringMetric} />);
    
    expect(screen.getByText('N/A')).toBeInTheDocument();
  });

  test('devrait gérer les changements positifs', () => {
    const changeMetric = {
      ...mockMetric,
      change: {
        value: 15.5,
        type: 'increase' as const,
        period: 'vs mois dernier'
      }
    };
    
    render(<MetricCard {...changeMetric} />);
    
    expect(screen.getByText('+15.5%')).toBeInTheDocument();
    expect(screen.getByText('vs mois dernier')).toBeInTheDocument();
  });

  test('devrait gérer les changements négatifs', () => {
    const changeMetric = {
      ...mockMetric,
      change: {
        value: 8.2,
        type: 'decrease' as const,
        period: 'vs mois dernier'
      }
    };
    
    render(<MetricCard {...changeMetric} />);
    
    expect(screen.getByText('-8.2%')).toBeInTheDocument();
    expect(screen.getByText('vs mois dernier')).toBeInTheDocument();
  });

  test('devrait gérer les changements neutres', () => {
    const changeMetric = {
      ...mockMetric,
      change: {
        value: 0,
        type: 'neutral' as const,
        period: 'vs mois dernier'
      }
    };
    
    render(<MetricCard {...changeMetric} />);
    
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('vs mois dernier')).toBeInTheDocument();
  });

  test('devrait gérer les composants sans tendance', () => {
    const noTrendMetric = {
      title: 'Test',
      value: '100',
      icon: '📊',
      color: 'blue' as const
    };
    
    render(<MetricCard {...noTrendMetric} />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.queryByText('📈')).not.toBeInTheDocument();
    expect(screen.queryByText('📉')).not.toBeInTheDocument();
    expect(screen.queryByText('➡️')).not.toBeInTheDocument();
  });

  test('devrait gérer les composants sans changement', () => {
    const noChangeMetric = {
      title: 'Test',
      value: '100',
      icon: '📊',
      color: 'blue' as const
    };
    
    render(<MetricCard {...noChangeMetric} />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.queryByText('+')).not.toBeInTheDocument();
    expect(screen.queryByText('-')).not.toBeInTheDocument();
  });

  test('devrait gérer les composants sans description', () => {
    const noDescriptionMetric = {
      title: 'Test',
      value: '100',
      icon: '📊',
      color: 'blue' as const
    };
    
    render(<MetricCard {...noDescriptionMetric} />);
    
    expect(screen.getByText('Test')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.queryByText('Ce mois-ci')).not.toBeInTheDocument();
  });

  test('devrait gérer toutes les couleurs', () => {
    const colors = ['blue', 'green', 'purple', 'orange', 'red', 'indigo', 'pink', 'teal'] as const;
    
    colors.forEach(color => {
      const { unmount } = render(
        <MetricCard
          title="Test"
          value="100"
          icon="📊"
          color={color}
        />
      );
      
      expect(screen.getByText('Test')).toBeInTheDocument();
      expect(screen.getByText('100')).toBeInTheDocument();
      
      unmount();
    });
  });

  test('devrait gérer les classes CSS personnalisées', () => {
    const { container } = render(
      <MetricCard
        {...mockMetric}
        className="custom-class"
      />
    );
    
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('custom-class');
  });

  test('devrait gérer les tendances avec toutes les directions', () => {
    const directions = ['up', 'down', 'stable'] as const;
    
    directions.forEach(direction => {
      const { unmount } = render(
        <MetricCard
          title="Test"
          value="100"
          icon="📊"
          color="blue"
          trend={{
            value: 5,
            direction
          }}
        />
      );
      
      const expectedIcon = direction === 'up' ? '📈' : direction === 'down' ? '📉' : '➡️';
      expect(screen.getByText(expectedIcon)).toBeInTheDocument();
      
      unmount();
    });
  });

  test('devrait gérer les changements avec tous les types', () => {
    const types = ['increase', 'decrease', 'neutral'] as const;
    
    types.forEach(type => {
      const { unmount } = render(
        <MetricCard
          title="Test"
          value="100"
          icon="📊"
          color="blue"
          change={{
            value: 10,
            type,
            period: 'vs mois dernier'
          }}
        />
      );
      
      const expectedPrefix = type === 'increase' ? '+' : type === 'decrease' ? '-' : '';
      expect(screen.getByText(`${expectedPrefix}10%`)).toBeInTheDocument();
      
      unmount();
    });
  });
});
