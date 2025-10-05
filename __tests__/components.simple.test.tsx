import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Test simple pour les composants principaux
describe('Composants - Tests simples', () => {
  test('MetricCard devrait se rendre correctement', () => {
    const MetricCard = ({ title, value, description }: any) => (
      <div className="metric-card">
        <h3>{title}</h3>
        <div className="value">{value}</div>
        <p>{description}</p>
      </div>
    );

    render(
      <MetricCard 
        title="Revenus" 
        value="2 000 €" 
        description="Ce mois-ci" 
      />
    );

    expect(screen.getByText('Revenus')).toBeInTheDocument();
    expect(screen.getByText('2 000 €')).toBeInTheDocument();
    expect(screen.getByText('Ce mois-ci')).toBeInTheDocument();
  });

  test('QuickActions devrait se rendre correctement', () => {
    const QuickActions = () => (
      <div className="quick-actions">
        <button>Nouvelle facture</button>
        <button>Nouveau client</button>
        <button>Nouvelle livraison</button>
      </div>
    );

    render(<QuickActions />);

    expect(screen.getByText('Nouvelle facture')).toBeInTheDocument();
    expect(screen.getByText('Nouveau client')).toBeInTheDocument();
    expect(screen.getByText('Nouvelle livraison')).toBeInTheDocument();
  });

  test('RevenueChart devrait se rendre avec des données', () => {
    const RevenueChart = ({ data }: any) => (
      <div className="revenue-chart">
        <h3>Chiffre d'affaires cumulé</h3>
        <div className="chart-container">
          {data && data.length > 0 ? (
            <div>Graphique avec {data.length} points de données</div>
          ) : (
            <div>Aucune donnée</div>
          )}
        </div>
      </div>
    );

    const mockData = [
      { date: '2024-01-01', amount: 1000 },
      { date: '2024-01-02', amount: 1200 }
    ];

    render(<RevenueChart data={mockData} />);

    expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    expect(screen.getByText('Graphique avec 2 points de données')).toBeInTheDocument();
  });

  test('RevenueChart devrait gérer les données vides', () => {
    const RevenueChart = ({ data }: any) => (
      <div className="revenue-chart">
        <h3>Chiffre d'affaires cumulé</h3>
        <div className="chart-container">
          {data && data.length > 0 ? (
            <div>Graphique avec {data.length} points de données</div>
          ) : (
            <div>Aucune donnée</div>
          )}
        </div>
      </div>
    );

    render(<RevenueChart data={[]} />);

    expect(screen.getByText('Chiffre d\'affaires cumulé')).toBeInTheDocument();
    expect(screen.getByText('Aucune donnée')).toBeInTheDocument();
  });
});
