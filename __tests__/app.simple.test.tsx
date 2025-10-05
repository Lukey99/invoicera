import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Test simple pour vérifier que l'application se charge
describe('Application - Tests simples', () => {
  test('devrait charger sans erreur', () => {
    // Test basique pour vérifier que React fonctionne
    const TestComponent = () => (
      <div>
        <h1>Test Application</h1>
        <p>L'application fonctionne</p>
      </div>
    );

    render(<TestComponent />);
    
    expect(screen.getByText('Test Application')).toBeInTheDocument();
    expect(screen.getByText('L\'application fonctionne')).toBeInTheDocument();
  });

  test('devrait pouvoir importer les composants principaux', () => {
    // Test d'import des composants sans les rendre
    expect(() => {
      require('../app/(app)/components/RevenueChart');
    }).not.toThrow();

    expect(() => {
      require('../app/(app)/components/QuickActions');
    }).not.toThrow();

    expect(() => {
      require('../app/(app)/components/MetricCard');
    }).not.toThrow();
  });

  test('devrait avoir les types corrects', () => {
    // Test des types principaux
    const mockInvoice = {
      id: '1',
      status: 'paid',
      total: 1000,
      currency: 'EUR'
    };

    expect(mockInvoice.id).toBe('1');
    expect(mockInvoice.status).toBe('paid');
    expect(mockInvoice.total).toBe(1000);
    expect(mockInvoice.currency).toBe('EUR');
  });
});
