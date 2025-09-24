import React from 'react';
import { render } from '@testing-library/react';
import VirtualList from '../../app/(app)/components/VirtualList';

// Test de performance pour VirtualList
describe('VirtualList Performance', () => {
  const createLargeDataset = (size: number) =>
    Array.from({ length: size }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
      description: `Description for item ${i}`,
      value: Math.random() * 1000,
    }));

  const renderItem = (item: any, index: number) => (
    <div key={item.id} data-testid={`item-${index}`} className="p-4 border-b">
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      <span>Value: {item.value.toFixed(2)}</span>
    </div>
  );

  it('handles 10,000 items efficiently', () => {
    const largeDataset = createLargeDataset(10000);

    const startTime = performance.now();

    render(
      <VirtualList
        items={largeDataset}
        itemHeight={80}
        containerHeight={400}
        renderItem={renderItem}
        overscan={5}
      />
    );

    const endTime = performance.now();
    const renderTime = endTime - startTime;

    // Le rendu devrait être rapide (< 100ms)
    expect(renderTime).toBeLessThan(100);

    // Vérifier qu'on n'a pas rendu tous les éléments
    const renderedItems = document.querySelectorAll('[data-testid^="item-"]');
    expect(renderedItems.length).toBeLessThan(20); // Seulement les éléments visibles
  });

  it('handles 100,000 items efficiently', () => {
    const hugeDataset = createLargeDataset(100000);

    const startTime = performance.now();

    render(
      <VirtualList
        items={hugeDataset}
        itemHeight={60}
        containerHeight={300}
        renderItem={renderItem}
        overscan={3}
      />
    );

    const endTime = performance.now();
    const renderTime = endTime - startTime;

    // Même avec 100k éléments, le rendu devrait être rapide
    expect(renderTime).toBeLessThan(150);

    // Vérifier qu'on n'a pas rendu tous les éléments
    const renderedItems = document.querySelectorAll('[data-testid^="item-"]');
    expect(renderedItems.length).toBeLessThan(15);
  });

  it('maintains performance with frequent updates', () => {
    const dataset = createLargeDataset(5000);
    const { rerender } = render(
      <VirtualList items={dataset} itemHeight={70} containerHeight={350} renderItem={renderItem} />
    );

    // Simuler plusieurs mises à jour
    for (let i = 0; i < 10; i++) {
      const startTime = performance.now();

      const updatedDataset = dataset.map(item => ({
        ...item,
        value: item.value + Math.random(),
      }));

      rerender(
        <VirtualList
          items={updatedDataset}
          itemHeight={70}
          containerHeight={350}
          renderItem={renderItem}
        />
      );

      const endTime = performance.now();
      const updateTime = endTime - startTime;

      // Chaque mise à jour devrait être rapide
      expect(updateTime).toBeLessThan(50);
    }
  });

  it('handles different item heights efficiently', () => {
    const dataset = createLargeDataset(2000);

    const heights = [30, 50, 80, 120, 200];

    heights.forEach(height => {
      const startTime = performance.now();

      render(
        <VirtualList
          items={dataset}
          itemHeight={height}
          containerHeight={400}
          renderItem={renderItem}
        />
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      // Le rendu devrait être rapide indépendamment de la hauteur
      expect(renderTime).toBeLessThan(100);
    });
  });
});
