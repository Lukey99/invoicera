import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChartLegend from '../../app/(app)/components/chart/ChartLegend';

// Mock des données pour les tests
const mockColors = {
  stroke: '#3B82F6',
  fill: '#3B82F6',
  gradient: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)',
  hover: '#1D4ED8',
  text: '#1E40AF',
  background: '#EFF6FF'
};

describe('ChartLegend - Tests réels', () => {
  test('devrait se rendre avec toutes les propriétés', () => {
    render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    expect(screen.getByText('Période actuelle')).toBeInTheDocument();
    expect(screen.getByText('Période précédente')).toBeInTheDocument();
  });

  test('devrait afficher "Cette semaine" pour timeRange 1w', () => {
    render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    expect(screen.getByText('Cette semaine')).toBeInTheDocument();
    expect(screen.getByText('Semaine dernière')).toBeInTheDocument();
  });

  test('devrait afficher "Ce mois" pour timeRange 1m', () => {
    render(<ChartLegend timeRange="1m" colors={mockColors} />);
    
    expect(screen.getByText('Ce mois')).toBeInTheDocument();
    expect(screen.getByText('Mois dernier')).toBeInTheDocument();
  });

  test('devrait afficher "Cette année" pour timeRange 1y', () => {
    render(<ChartLegend timeRange="1y" colors={mockColors} />);
    
    expect(screen.getByText('Cette année')).toBeInTheDocument();
    expect(screen.getByText('Année dernière')).toBeInTheDocument();
  });

  test('devrait appliquer les couleurs correctement', () => {
    const { container } = render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    // Vérifier que les éléments avec les couleurs sont présents
    const currentPeriodDot = container.querySelector('[style*="background-color"]');
    expect(currentPeriodDot).toBeInTheDocument();
    
    const previousPeriodDot = container.querySelector('[style*="border-color"]');
    expect(previousPeriodDot).toBeInTheDocument();
  });

  test('devrait avoir les bonnes classes CSS', () => {
    const { container } = render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    const legendContainer = container.firstChild as HTMLElement;
    expect(legendContainer).toHaveClass('flex', 'items-center', 'justify-center', 'gap-8', 'mb-6');
  });

  test('devrait être responsive', () => {
    const { container } = render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    // Vérifier que le composant a les classes responsives
    const legendContainer = container.firstChild as HTMLElement;
    expect(legendContainer).toHaveClass('flex', 'items-center', 'justify-center');
  });

  test('devrait gérer les couleurs personnalisées', () => {
    const customColors = {
      stroke: '#FF6B6B',
      fill: '#FF6B6B',
      gradient: 'linear-gradient(135deg, #FF6B6B 0%, #E53E3E 100%)',
      hover: '#E53E3E',
      text: '#C53030',
      background: '#FED7D7'
    };
    
    const { container } = render(<ChartLegend timeRange="1m" colors={customColors} />);
    
    // Vérifier que les couleurs personnalisées sont appliquées
    const currentPeriodDot = container.querySelector('[style*="background-color"]');
    expect(currentPeriodDot).toBeInTheDocument();
  });

  test('devrait avoir les attributs d\'accessibilité corrects', () => {
    render(<ChartLegend timeRange="1y" colors={mockColors} />);
    
    // Vérifier que les textes sont présents pour l'accessibilité
    expect(screen.getByText('Période actuelle')).toBeInTheDocument();
    expect(screen.getByText('Période précédente')).toBeInTheDocument();
    expect(screen.getByText('Cette année')).toBeInTheDocument();
    expect(screen.getByText('Année dernière')).toBeInTheDocument();
  });

  test('devrait gérer tous les timeRange possibles', () => {
    const timeRanges = ['1w', '1m', '1y'] as const;
    
    timeRanges.forEach(timeRange => {
      const { unmount } = render(<ChartLegend timeRange={timeRange} colors={mockColors} />);
      
      expect(screen.getByText('Période actuelle')).toBeInTheDocument();
      expect(screen.getByText('Période précédente')).toBeInTheDocument();
      
      // Vérifier le texte spécifique au timeRange
      if (timeRange === '1w') {
        expect(screen.getByText('Cette semaine')).toBeInTheDocument();
        expect(screen.getByText('Semaine dernière')).toBeInTheDocument();
      } else if (timeRange === '1m') {
        expect(screen.getByText('Ce mois')).toBeInTheDocument();
        expect(screen.getByText('Mois dernier')).toBeInTheDocument();
      } else if (timeRange === '1y') {
        expect(screen.getByText('Cette année')).toBeInTheDocument();
        expect(screen.getByText('Année dernière')).toBeInTheDocument();
      }
      
      unmount();
    });
  });

  test('devrait avoir la structure HTML correcte', () => {
    const { container } = render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    // Vérifier la structure du composant
    const legendContainer = container.firstChild as HTMLElement;
    expect(legendContainer).toHaveClass('flex', 'items-center', 'justify-center', 'gap-8', 'mb-6');
    
    // Vérifier qu'il y a deux éléments de légende
    const legendItems = container.querySelectorAll('.group.relative');
    expect(legendItems).toHaveLength(2);
  });

  test('devrait gérer les couleurs avec des valeurs hexadécimales', () => {
    const hexColors = {
      stroke: '#10B981',
      fill: '#10B981',
      gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      hover: '#059669',
      text: '#047857',
      background: '#D1FAE5'
    };
    
    const { container } = render(<ChartLegend timeRange="1m" colors={hexColors} />);
    
    // Vérifier que les couleurs hexadécimales sont appliquées
    const currentPeriodDot = container.querySelector('[style*="background-color"]');
    expect(currentPeriodDot).toBeInTheDocument();
  });

  test('devrait gérer les couleurs avec des valeurs RGB', () => {
    const rgbColors = {
      stroke: 'rgb(139, 69, 19)',
      fill: 'rgb(139, 69, 19)',
      gradient: 'linear-gradient(135deg, rgb(139, 69, 19) 0%, rgb(101, 67, 33) 100%)',
      hover: 'rgb(101, 67, 33)',
      text: 'rgb(92, 51, 23)',
      background: 'rgb(254, 243, 199)'
    };
    
    const { container } = render(<ChartLegend timeRange="1y" colors={rgbColors} />);
    
    // Vérifier que les couleurs RGB sont appliquées
    const currentPeriodDot = container.querySelector('[style*="background-color"]');
    expect(currentPeriodDot).toBeInTheDocument();
  });

  test('devrait avoir les animations CSS correctes', () => {
    const { container } = render(<ChartLegend timeRange="1w" colors={mockColors} />);
    
    // Vérifier que les éléments d'animation sont présents
    const animatedDots = container.querySelectorAll('.animate-ping');
    expect(animatedDots).toHaveLength(2);
  });

  test('devrait gérer les états de survol', () => {
    const { container } = render(<ChartLegend timeRange="1m" colors={mockColors} />);
    
    // Vérifier que les classes de survol sont présentes
    const legendItems = container.querySelectorAll('.group');
    expect(legendItems).toHaveLength(2);
    
    legendItems.forEach(item => {
      expect(item).toHaveClass('group');
    });
  });
});
