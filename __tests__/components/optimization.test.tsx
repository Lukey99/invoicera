import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import OptimizedImage from '../../app/(app)/components/OptimizedImage';
import OptimizedIcon from '../../app/(app)/components/OptimizedIcon';
import VirtualList from '../../app/(app)/components/VirtualList';
import ResourcePreloader from '../../app/(app)/components/ResourcePreloader';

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

describe('Optimization Components', () => {
  describe('OptimizedImage', () => {
    it('renders with lazy loading by default', () => {
      render(<OptimizedImage src="/test-image.jpg" alt="Test image" width={100} height={100} />);

      // Devrait afficher un placeholder pendant le chargement
      expect(document.querySelector('.bg-slate-200')).toBeInTheDocument();
    });

    it('renders with priority when specified', () => {
      render(
        <OptimizedImage
          src="/test-image.jpg"
          alt="Test image"
          width={100}
          height={100}
          priority={true}
        />
      );

      expect(document.querySelector('img')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      render(
        <OptimizedImage
          src="/test-image.jpg"
          alt="Test image"
          width={100}
          height={100}
          className="custom-class"
        />
      );

      const container = document.querySelector('.custom-class');
      expect(container).toBeInTheDocument();
    });
  });

  describe('OptimizedIcon', () => {
    it('renders dashboard icon', () => {
      render(<OptimizedIcon name="dashboard" size={24} />);

      const svg = document.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders with custom size and color', () => {
      render(<OptimizedIcon name="search" size={32} color="red" className="custom-icon" />);

      const container = document.querySelector('.custom-icon');
      expect(container).toBeInTheDocument();
    });

    it('handles unknown icon gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      render(<OptimizedIcon name="unknown-icon" />);

      expect(consoleSpy).toHaveBeenCalledWith('Icon "unknown-icon" not found');
      consoleSpy.mockRestore();
    });
  });

  describe('VirtualList', () => {
    const mockItems = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
    }));

    const renderItem = (item: any, index: number) => (
      <div key={item.id} data-testid={`item-${index}`}>
        {item.name}
      </div>
    );

    it('renders only visible items', () => {
      render(
        <VirtualList
          items={mockItems}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
        />
      );

      // Devrait rendre seulement les éléments visibles (environ 6-7 avec overscan)
      const visibleItems = screen.getAllByTestId(/^item-/);
      expect(visibleItems.length).toBeLessThan(20); // Beaucoup moins que 1000
    });

    it('handles empty list', () => {
      render(
        <VirtualList items={[]} itemHeight={50} containerHeight={300} renderItem={renderItem} />
      );

      expect(screen.queryByTestId(/^item-/)).not.toBeInTheDocument();
    });

    it('applies custom className', () => {
      render(
        <VirtualList
          items={mockItems.slice(0, 10)}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          className="custom-list"
        />
      );

      const container = document.querySelector('.custom-list');
      expect(container).toBeInTheDocument();
    });
  });

  describe('ResourcePreloader', () => {
    it('renders without crashing', () => {
      const resources = [
        { href: '/test.css', as: 'style' as const },
        { href: '/test.js', as: 'script' as const },
      ];

      render(<ResourcePreloader resources={resources} />);

      // Le composant ne rend rien visible
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });

    it('handles high priority resources', () => {
      const resources = [{ href: '/critical.css', as: 'style' as const }];

      render(<ResourcePreloader resources={resources} priority="high" />);

      // Le composant ne rend rien visible
      expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
  });
});
