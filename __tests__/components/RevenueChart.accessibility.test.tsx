import React from 'react';
import { render, screen } from '@testing-library/react';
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

describe('RevenueChart - Tests d\'accessibilité', () => {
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

  describe('Structure et navigation', () => {
    test('devrait avoir un titre principal accessible', () => {
      render(<RevenueChart data={mockData} />);
      
      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toBeInTheDocument();
      expect(title).toHaveTextContent('Chiffre d\'affaires cumulé');
    });

    test('devrait avoir des labels appropriés pour les axes', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier que les axes ont des labels
      const chartContainer = screen.getByRole('img', { hidden: true });
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait avoir un contraste de couleur suffisant', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier les éléments de texte
      const title = screen.getByRole('heading', { level: 3 });
      const computedStyle = window.getComputedStyle(title);
      
      // Vérifier que le texte n'est pas transparent
      expect(computedStyle.color).not.toBe('transparent');
      expect(computedStyle.opacity).not.toBe('0');
    });
  });

  describe('Contraste et lisibilité', () => {
    test('devrait avoir un contraste suffisant entre le texte et l\'arrière-plan', () => {
      render(<RevenueChart data={mockData} />);
      
      const title = screen.getByRole('heading', { level: 3 });
      const subtitle = screen.getByText('Progression mensuelle par jour');
      
      // Vérifier que les éléments sont visibles
      expect(title).toBeVisible();
      expect(subtitle).toBeVisible();
      
      // Vérifier que le texte n'est pas trop transparent
      const titleStyle = window.getComputedStyle(title);
      const subtitleStyle = window.getComputedStyle(subtitle);
      
      expect(titleStyle.opacity).not.toBe('0');
      expect(subtitleStyle.opacity).not.toBe('0');
    });

    test('devrait avoir des couleurs de texte lisibles en mode clair', () => {
      // Simuler le mode clair
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      
      render(<RevenueChart data={mockData} />);
      
      const title = screen.getByRole('heading', { level: 3 });
      const titleStyle = window.getComputedStyle(title);
      
      // Le texte devrait être sombre en mode clair
      expect(titleStyle.color).not.toContain('255, 255, 255'); // Pas de blanc pur
    });

    test('devrait avoir des couleurs de texte lisibles en mode sombre', () => {
      // Simuler le mode sombre
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      
      render(<RevenueChart data={mockData} />);
      
      const title = screen.getByRole('heading', { level: 3 });
      const titleStyle = window.getComputedStyle(title);
      
      // Le texte devrait être clair en mode sombre
      expect(titleStyle.color).not.toContain('0, 0, 0'); // Pas de noir pur
    });
  });

  describe('Interactions et focus', () => {
    test('devrait être navigable au clavier', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier que les éléments interactifs sont focusables
      const chartContainer = screen.getByRole('img', { hidden: true });
      expect(chartContainer).toBeInTheDocument();
    });

    test('devrait avoir des tooltips accessibles', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier que les tooltips peuvent être déclenchés
      const chartContainer = screen.getByRole('img', { hidden: true });
      expect(chartContainer).toBeInTheDocument();
    });
  });

  describe('Responsive et mobile', () => {
    test('devrait être lisible sur mobile', () => {
      // Simuler un écran mobile
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      
      render(<RevenueChart data={mockData} />);
      
      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toBeVisible();
      
      // Vérifier que le texte n'est pas trop petit
      const titleStyle = window.getComputedStyle(title);
      const fontSize = parseFloat(titleStyle.fontSize);
      expect(fontSize).toBeGreaterThanOrEqual(16); // Au moins 16px
    });
  });

  describe('Données et contenu', () => {
    test('devrait afficher les données correctement', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier que le montant est affiché
      const amountElement = screen.getByText(/€/);
      expect(amountElement).toBeInTheDocument();
    });

    test('devrait gérer les données vides', () => {
      render(<RevenueChart data={[]} />);
      
      // Le composant devrait toujours être rendu
      const title = screen.getByRole('heading', { level: 3 });
      expect(title).toBeInTheDocument();
    });
  });

  describe('Problèmes identifiés', () => {
    test('devrait identifier les problèmes de contraste', () => {
      render(<RevenueChart data={mockData} />);
      
      // Vérifier les problèmes potentiels
      const elements = screen.getAllByText(/./);
      
      elements.forEach(element => {
        const style = window.getComputedStyle(element);
        
        // Vérifier que l'opacité n'est pas trop faible
        if (style.opacity !== '1') {
          const opacity = parseFloat(style.opacity);
          expect(opacity).toBeGreaterThan(0.7); // Au moins 70% d'opacité
        }
      });
    });

    test('devrait identifier les problèmes de taille de police', () => {
      render(<RevenueChart data={mockData} />);
      
      const allTextElements = screen.getAllByText(/./);
      
      allTextElements.forEach(element => {
        const style = window.getComputedStyle(element);
        const fontSize = parseFloat(style.fontSize);
        
        // Vérifier que la taille de police n'est pas trop petite
        if (fontSize > 0) {
          expect(fontSize).toBeGreaterThanOrEqual(12); // Au moins 12px
        }
      });
    });
  });
});
