import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CustomTooltip from '../../app/(app)/components/chart/CustomTooltip';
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

const mockPayload = [
  {
    payload: mockChartData[1]
  }
];

describe('CustomTooltip - Tests réels', () => {
  test('ne devrait pas se rendre quand active est false', () => {
    const { container } = render(
      <CustomTooltip
        active={false}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  test('ne devrait pas se rendre quand payload est vide', () => {
    const { container } = render(
      <CustomTooltip
        active={true}
        payload={[]}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  test('ne devrait pas se rendre quand payload est null', () => {
    const { container } = render(
      <CustomTooltip
        active={true}
        payload={null}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  test('devrait se rendre avec des données actives', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('CA cumulé')).toBeInTheDocument();
    expect(screen.getByText('1 500,00 €')).toBeInTheDocument();
  });

  test('devrait afficher la date formatée pour 1w', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    // Vérifier que la date est formatée (le format exact peut varier selon la locale)
    expect(screen.getByText(/mar\. 2|mar 2/)).toBeInTheDocument();
  });

  test('devrait afficher la date formatée pour 1m', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1m"
        chartData={mockChartData}
      />
    );

    // Vérifier que la date est formatée pour le mois
    expect(screen.getByText(/janvier 2024/)).toBeInTheDocument();
  });

  test('devrait afficher la date formatée pour 1y', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1y"
        chartData={mockChartData}
      />
    );

    // Vérifier que la date est formatée pour l'année
    expect(screen.getByText(/janv\. 2024/)).toBeInTheDocument();
  });

  test('devrait afficher "Aujourd\'hui" pour isCurrentTime', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Aujourd\'hui')).toBeInTheDocument();
  });

  test('devrait afficher "Futur" pour les données futures', () => {
    const futurePayload = [{ payload: mockChartData[2] }];
    
    render(
      <CustomTooltip
        active={true}
        payload={futurePayload}
        label="3"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Futur')).toBeInTheDocument();
    expect(screen.getByText('(projection)')).toBeInTheDocument();
    expect(screen.getByText('Données projetées')).toBeInTheDocument();
  });

  test('devrait afficher le gain du jour pour 1w', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Gain du jour')).toBeInTheDocument();
    expect(screen.getByText('500,00 €')).toBeInTheDocument();
  });

  test('devrait afficher le gain du mois pour 1m', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1m"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Gain du mois')).toBeInTheDocument();
  });

  test('devrait afficher le gain de l\'année pour 1y', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1y"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Gain de l\'année')).toBeInTheDocument();
  });

  test('devrait afficher la comparaison avec la période précédente', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    expect(screen.getByText('Semaine dernière')).toBeInTheDocument();
    expect(screen.getByText('1 200,00 €')).toBeInTheDocument();
  });

  test('devrait afficher la progression positive', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    // Vérifier que la progression est affichée (500 de différence)
    expect(screen.getByText(/↗/)).toBeInTheDocument();
  });

  test('devrait gérer les données sans progression', () => {
    const noProgressionData = [
      { 
        day: '1', 
        amount: 1000, 
        amountPrevious: 800, 
        dailyAmount: 200,
        pastAmount: 1000,
        futureAmount: null,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z'
      }
    ];

    const noProgressionPayload = [{ payload: noProgressionData[0] }];

    render(
      <CustomTooltip
        active={true}
        payload={noProgressionPayload}
        label="1"
        timeRange="1w"
        chartData={noProgressionData}
      />
    );

    expect(screen.getByText('CA cumulé')).toBeInTheDocument();
    expect(screen.getByText('1 000,00 €')).toBeInTheDocument();
  });

  test('devrait avoir la structure HTML correcte', () => {
    const { container } = render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={mockChartData}
      />
    );

    const tooltip = container.firstChild as HTMLElement;
    expect(tooltip).toHaveClass('bg-gradient-to-br', 'rounded-2xl', 'p-4', 'shadow-2xl');
  });

  test('devrait gérer les données avec chartData null', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={null as any}
      />
    );

    expect(screen.getByText('CA cumulé')).toBeInTheDocument();
  });

  test('devrait gérer les données avec chartData vide', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1w"
        chartData={[]}
      />
    );

    expect(screen.getByText('CA cumulé')).toBeInTheDocument();
  });

  // Tests supplémentaires pour une couverture complète
  test('devrait gérer les données sans progression', () => {
    const noProgressionData = [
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
        amount: 1000, 
        amountPrevious: 900, 
        dailyAmount: 0,
        pastAmount: 1000,
        futureAmount: null,
        isCurrentTime: true,
        date: '2024-01-02T00:00:00.000Z',
        dayLabel: 'Mar',
        month: 'Jan'
      }
    ];
    
    const noProgressionPayload = [
      {
        payload: noProgressionData[1]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={noProgressionPayload}
        label="2"
        timeRange="1w"
        chartData={noProgressionData}
      />
    );
    
    expect(screen.queryByText('↗')).not.toBeInTheDocument();
    expect(screen.queryByText('↘')).not.toBeInTheDocument();
  });

  test('devrait gérer les données avec montant précédent de 0', () => {
    const zeroPreviousData = [
      { 
        day: '1', 
        amount: 1000, 
        amountPrevious: 0, 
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
        amount: 1200, 
        amountPrevious: 0, 
        dailyAmount: 200,
        pastAmount: 1200,
        futureAmount: null,
        isCurrentTime: true,
        date: '2024-01-02T00:00:00.000Z',
        dayLabel: 'Mar',
        month: 'Jan'
      }
    ];
    
    const zeroPreviousPayload = [
      {
        payload: zeroPreviousData[1]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={zeroPreviousPayload}
        label="2"
        timeRange="1w"
        chartData={zeroPreviousData}
      />
    );
    
    expect(screen.queryByText('↗')).not.toBeInTheDocument();
    expect(screen.queryByText('↘')).not.toBeInTheDocument();
  });

  test('devrait gérer les données sans point précédent', () => {
    const singleData = [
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
      }
    ];
    
    const singlePayload = [
      {
        payload: singleData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={singlePayload}
        label="1"
        timeRange="1w"
        chartData={singleData}
      />
    );
    
    expect(screen.queryByText('↗')).not.toBeInTheDocument();
    expect(screen.queryByText('↘')).not.toBeInTheDocument();
  });

  test('devrait gérer les données avec chartData null', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="1"
        timeRange="1w"
        chartData={null as any}
      />
    );
    
    expect(screen.queryByText('↗')).not.toBeInTheDocument();
    expect(screen.queryByText('↘')).not.toBeInTheDocument();
  });

  test('devrait gérer les données avec chartData non-array', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="1"
        timeRange="1w"
        chartData={{} as any}
      />
    );
    
    expect(screen.queryByText('↗')).not.toBeInTheDocument();
    expect(screen.queryByText('↘')).not.toBeInTheDocument();
  });

  test('devrait gérer les données passées', () => {
    const pastData = [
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
      }
    ];
    
    const pastPayload = [
      {
        payload: pastData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={pastPayload}
        label="1"
        timeRange="1w"
        chartData={pastData}
      />
    );
    
    expect(screen.getByText('CA cumulé')).toBeInTheDocument();
  });

  test('devrait gérer les données futures', () => {
    const futureData = [
      { 
        day: '1', 
        amount: 1000, 
        amountPrevious: 800, 
        dailyAmount: 200,
        pastAmount: null,
        futureAmount: 1000,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    const futurePayload = [
      {
        payload: futureData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={futurePayload}
        label="1"
        timeRange="1w"
        chartData={futureData}
      />
    );
    
    expect(screen.getByText('Futur')).toBeInTheDocument();
  });

  test('devrait gérer les données actuelles', () => {
    const currentData = [
      { 
        day: '1', 
        amount: 1000, 
        amountPrevious: 800, 
        dailyAmount: 200,
        pastAmount: 1000,
        futureAmount: null,
        isCurrentTime: true,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    const currentPayload = [
      {
        payload: currentData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={currentPayload}
        label="1"
        timeRange="1w"
        chartData={currentData}
      />
    );
    
    expect(screen.getByText('Aujourd\'hui')).toBeInTheDocument();
  });

  test('devrait gérer les données futures non-actuelles', () => {
    const futureData = [
      { 
        day: '1', 
        amount: 1000, 
        amountPrevious: 800, 
        dailyAmount: 200,
        pastAmount: null,
        futureAmount: 1000,
        isCurrentTime: false,
        date: '2024-01-01T00:00:00.000Z',
        dayLabel: 'Lun',
        month: 'Jan'
      }
    ];
    
    const futurePayload = [
      {
        payload: futureData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={futurePayload}
        label="1"
        timeRange="1w"
        chartData={futureData}
      />
    );
    
    expect(screen.getByText('Futur')).toBeInTheDocument();
    expect(screen.getByText('(projection)')).toBeInTheDocument();
  });

  test('devrait gérer les données avec des montants très petits', () => {
    const smallAmountData = [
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
    
    const smallAmountPayload = [
      {
        payload: smallAmountData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={smallAmountPayload}
        label="1"
        timeRange="1w"
        chartData={smallAmountData}
      />
    );
    
    expect(screen.getAllByText('0,01 €')).toHaveLength(3);
  });

  test('devrait gérer les données avec des montants très grands', () => {
    const largeAmountData = [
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
    
    const largeAmountPayload = [
      {
        payload: largeAmountData[0]
      }
    ];
    
    render(
      <CustomTooltip
        active={true}
        payload={largeAmountPayload}
        label="1"
        timeRange="1w"
        chartData={largeAmountData}
      />
    );
    
    expect(screen.getByText('1 000 000,00 €')).toBeInTheDocument();
  });

  test('devrait afficher "Mois dernier" pour 1 mois', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1m"
        chartData={mockChartData}
      />
    );
    
    expect(screen.getByText('Mois dernier')).toBeInTheDocument();
  });

  test('devrait afficher "Année dernière" pour 1 an', () => {
    render(
      <CustomTooltip
        active={true}
        payload={mockPayload}
        label="2"
        timeRange="1y"
        chartData={mockChartData}
      />
    );
    
    expect(screen.getByText('Année dernière')).toBeInTheDocument();
  });
});
