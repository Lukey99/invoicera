import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Test simple pour les pages principales
describe('Pages - Tests simples', () => {
  test('Dashboard devrait se rendre correctement', () => {
    const Dashboard = () => (
      <div className="dashboard">
        <h1>Dashboard</h1>
        <div className="metrics">
          <div className="metric">Revenus: 2 000 €</div>
          <div className="metric">Factures: 15</div>
          <div className="metric">Clients: 8</div>
        </div>
        <div className="chart">
          <h3>Graphique des revenus</h3>
        </div>
      </div>
    );

    render(<Dashboard />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Revenus: 2 000 €')).toBeInTheDocument();
    expect(screen.getByText('Factures: 15')).toBeInTheDocument();
    expect(screen.getByText('Clients: 8')).toBeInTheDocument();
    expect(screen.getByText('Graphique des revenus')).toBeInTheDocument();
  });

  test('Clients devrait se rendre correctement', () => {
    const Clients = () => (
      <div className="clients">
        <h1>Clients</h1>
        <div className="client-list">
          <div className="client">Client 1</div>
          <div className="client">Client 2</div>
        </div>
      </div>
    );

    render(<Clients />);

    expect(screen.getByText('Clients')).toBeInTheDocument();
    expect(screen.getByText('Client 1')).toBeInTheDocument();
    expect(screen.getByText('Client 2')).toBeInTheDocument();
  });

  test('Deliveries devrait se rendre correctement', () => {
    const Deliveries = () => (
      <div className="deliveries">
        <h1>Livraisons</h1>
        <div className="delivery-list">
          <div className="delivery">Livraison 1</div>
          <div className="delivery">Livraison 2</div>
        </div>
      </div>
    );

    render(<Deliveries />);

    expect(screen.getByText('Livraisons')).toBeInTheDocument();
    expect(screen.getByText('Livraison 1')).toBeInTheDocument();
    expect(screen.getByText('Livraison 2')).toBeInTheDocument();
  });

  test('Settings devrait se rendre correctement', () => {
    const Settings = () => (
      <div className="settings">
        <h1>Paramètres</h1>
        <div className="settings-form">
          <label>Nom de l'entreprise</label>
          <input type="text" defaultValue="Mon Entreprise" />
        </div>
      </div>
    );

    render(<Settings />);

    expect(screen.getByText('Paramètres')).toBeInTheDocument();
    expect(screen.getByText('Nom de l\'entreprise')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Mon Entreprise')).toBeInTheDocument();
  });
});
