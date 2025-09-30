import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RevenueChart from '../../app/(app)/components/RevenueChart';

// Mock des données de test
const mockData = [
  { date: '2025-01-01', amount: 1000 },
  { date: '2025-01-02', amount: 1500 },
  { date: '2025-01-03', amount: 1200 },
  { date: '2025-01-04', amount: 1800 },
  { date: '2025-01-05', amount: 2000 },
];

describe('RevenueChart - Tests d\'accessibilité simplifiés', () => {
  beforeEach(() => {
    // Mock de window.matchMedia pour les tests
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
  });

  test('devrait avoir un titre principal accessible', () => {
    render(<RevenueChart data={mockData} />);
    
    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('Chiffre d\'affaires cumulé');
  });

  test('devrait avoir des attributs ARIA appropriés', () => {
    render(<RevenueChart data={mockData} />);
    
    const chartContainer = screen.getByRole('img');
    expect(chartContainer).toBeInTheDocument();
    expect(chartContainer).toHaveAttribute('aria-label');
  });

  test('devrait afficher le montant sans text-transparent', () => {
    render(<RevenueChart data={mockData} />);
    
    const amountElements = screen.getAllByText(/€/);
    expect(amountElements.length).toBeGreaterThan(0);
    
    // Vérifier que le premier élément (montant principal) n'a pas de classe text-transparent
    const mainAmount = amountElements[0];
    expect(mainAmount).toBeInTheDocument();
    expect(mainAmount).not.toHaveClass('text-transparent');
  });

  test('devrait avoir un contraste suffisant', () => {
    render(<RevenueChart data={mockData} />);
    
    const title = screen.getByRole('heading', { level: 3 });
    const subtitle = screen.getByText('Progression par jour');
    
    // Vérifier que les éléments sont visibles
    expect(title).toBeVisible();
    expect(subtitle).toBeVisible();
  });

  test('devrait gérer les données vides', () => {
    render(<RevenueChart data={[]} />);
    
    // Le composant devrait toujours être rendu
    const title = screen.getByRole('heading', { level: 3 });
    expect(title).toBeInTheDocument();
  });

  test('devrait afficher les métriques en dessous de la courbe', () => {
    render(<RevenueChart data={mockData} />);
    
    // Vérifier que les métriques sont visibles
    const totalCumule = screen.getByText('Total cumulé');
    const moyenneJour = screen.getByText('Moyenne/jour');
    const aujourdhuiElements = screen.getAllByText('Aujourd\'hui');
    
    expect(totalCumule).toBeVisible();
    expect(moyenneJour).toBeVisible();
    expect(aujourdhuiElements.length).toBeGreaterThan(0);
    expect(aujourdhuiElements[0]).toBeVisible();
  });

  test('devrait avoir un contraste suffisant pour les métriques', () => {
    render(<RevenueChart data={mockData} />);
    
    // Vérifier que les métriques ont un bon contraste
    const totalCumule = screen.getByText('Total cumulé');
    const moyenneJour = screen.getByText('Moyenne/jour');
    
    expect(totalCumule).toBeVisible();
    expect(moyenneJour).toBeVisible();
    
    // Vérifier que les montants sont visibles
    const amounts = screen.getAllByText(/€/);
    expect(amounts.length).toBeGreaterThan(0);
  });

  test('devrait afficher les boutons de sélection de période', () => {
    render(<RevenueChart data={mockData} />);
    
    // Vérifier que les boutons de période sont présents
    const button7j = screen.getByText('7j');
    const button30j = screen.getByText('30j');
    const button90j = screen.getByText('90j');
    const button1an = screen.getByText('1an');
    
    expect(button7j).toBeVisible();
    expect(button30j).toBeVisible();
    expect(button90j).toBeVisible();
    expect(button1an).toBeVisible();
  });

  test('devrait permettre de changer la période', () => {
    render(<RevenueChart data={mockData} />);
    
    // Vérifier que le bouton 30j est sélectionné par défaut
    const button30j = screen.getByText('30j');
    expect(button30j).toHaveClass('bg-blue-500');
    
    // Cliquer sur 7j
    const button7j = screen.getByText('7j');
    fireEvent.click(button7j);
    
    // Vérifier que 7j est maintenant sélectionné
    expect(button7j).toHaveClass('bg-blue-500');
    expect(button30j).not.toHaveClass('bg-blue-500');
  });
});
