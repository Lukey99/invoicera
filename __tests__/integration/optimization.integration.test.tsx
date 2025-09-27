import React from 'react';
import { render, screen, fireEvent, waitFor, renderHook, act } from '@testing-library/react';
import {
  OptimizedImage,
  OptimizedIcon,
  VirtualList,
  ResourcePreloader,
} from '../../app/(app)/components';
import { useServiceWorker } from '../../app/(app)/hooks/useServiceWorker';

// Mock Next.js Image
jest.mock('next/image', () => {
  return function MockImage({ src, alt, priority, blurDataURL, ...props }: any) {
    // Filtrer les props non-DOM pour éviter les warnings
    const domProps = { ...props };
    delete domProps.priority;
    delete domProps.blurDataURL;
    delete domProps.placeholder;
    delete domProps.sizes;
    delete domProps.quality;
    delete domProps.onLoad;

    return <img src={src} alt={alt} {...domProps} />;
  };
});

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(callback => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock du Service Worker
const mockServiceWorker = {
  register: jest.fn().mockResolvedValue({
    installing: null,
    waiting: null,
    active: null,
    addEventListener: jest.fn(),
    unregister: jest.fn(),
  }),
  addEventListener: jest.fn(),
  controller: null,
};

Object.defineProperty(navigator, 'serviceWorker', {
  value: mockServiceWorker,
  writable: true,
});

describe('Optimization Integration', () => {
  it('renders all optimization components together', () => {
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    const renderItem = (item: any, index: number) => (
      <div key={item.id} data-testid={`item-${index}`}>
        <OptimizedIcon name="dashboard" size={16} />
        <span>{item.name}</span>
      </div>
    );

    render(
      <div>
        <OptimizedImage
          src="/hero-image.jpg"
          alt="Hero image"
          width={400}
          height={200}
          priority={true}
        />

        <VirtualList
          items={largeDataset}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
        />

        <ResourcePreloader
          resources={[
            { href: '/critical.css', as: 'style' },
            { href: '/app.js', as: 'script' },
          ]}
          priority="high"
        />
      </div>
    );

    // Vérifier que tous les composants sont rendus
    expect(screen.getByRole('img', { name: 'Hero image' })).toBeInTheDocument();
    expect(document.querySelector('svg')).toBeInTheDocument(); // Icon
    expect(document.querySelector('.overflow-auto')).toBeInTheDocument(); // VirtualList
  });

  it('handles service worker integration', async () => {
    const { result } = renderHook(() => useServiceWorker());

    // Attendre que le Service Worker soit initialisé
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    expect(result.current.isSupported).toBe(true);
    expect(typeof result.current.updateServiceWorker).toBe('function');
    expect(typeof result.current.unregisterServiceWorker).toBe('function');
  });

  it('optimizes image loading with lazy loading', async () => {
    render(
      <OptimizedImage src="/lazy-image.jpg" alt="Lazy image" width={200} height={150} lazy={true} />
    );

    // L'image devrait être rendue mais pas encore chargée
    const placeholder = document.querySelector('.bg-slate-200');
    expect(placeholder).toBeInTheDocument();
  });

  it('handles virtual scrolling with different data types', () => {
    const stringData = Array.from({ length: 500 }, (_, i) => `String ${i}`);
    const objectData = Array.from({ length: 500 }, (_, i) => ({
      id: i,
      title: `Title ${i}`,
      content: `Content ${i}`,
    }));

    const renderString = (item: string, index: number) => (
      <div key={index} data-testid={`string-${index}`}>
        {item}
      </div>
    );

    const renderObject = (item: any, index: number) => (
      <div key={item.id} data-testid={`object-${index}`}>
        <h3>{item.title}</h3>
        <p>{item.content}</p>
      </div>
    );

    // Test avec des strings
    const { rerender } = render(
      <VirtualList
        items={stringData}
        itemHeight={40}
        containerHeight={200}
        renderItem={renderString}
      />
    );

    expect(screen.getAllByTestId(/^string-/)).toHaveLength(11); // Seulement les éléments visibles

    // Test avec des objets
    rerender(
      <VirtualList
        items={objectData}
        itemHeight={60}
        containerHeight={200}
        renderItem={renderObject}
      />
    );

    expect(screen.getAllByTestId(/^object-/)).toHaveLength(10); // Seulement les éléments visibles
  });

  it('maintains performance with mixed content', () => {
    const mixedData = Array.from({ length: 2000 }, (_, i) => ({
      id: i,
      type: i % 3 === 0 ? 'image' : i % 3 === 1 ? 'text' : 'icon',
      content: `Content ${i}`,
    }));

    const renderMixed = (item: any, index: number) => (
      <div key={item.id} data-testid={`mixed-${index}`} className="p-2">
        {item.type === 'image' && (
          <OptimizedImage
            src={`/image-${item.id}.jpg`}
            alt={`Image ${item.id}`}
            width={50}
            height={50}
          />
        )}
        {item.type === 'icon' && <OptimizedIcon name="dashboard" size={20} />}
        <span>{item.content}</span>
      </div>
    );

    const startTime = performance.now();

    render(
      <VirtualList
        items={mixedData}
        itemHeight={80}
        containerHeight={400}
        renderItem={renderMixed}
      />
    );

    const endTime = performance.now();
    const renderTime = endTime - startTime;

    // Le rendu devrait être rapide même avec du contenu mixte
    expect(renderTime).toBeLessThan(100);

    // Vérifier qu'on n'a rendu que les éléments visibles
    const renderedItems = screen.getAllByTestId(/^mixed-/);
    expect(renderedItems.length).toBeLessThan(15);
  });
});
