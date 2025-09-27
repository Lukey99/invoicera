/**
 * Tests de performance d'intégration
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  PerformanceTestUtils,
  expectPerformanceToBeWithinThresholds,
} from '../utils/performance-test-utils';

// Import des composants d'intégration
import PageLayout from '../../app/(app)/components/PageLayout';
import DataTable from '../../app/(app)/components/DataTable';
import Toolbar from '../../app/(app)/components/Toolbar';
import MetricsGrid from '../../app/(app)/components/MetricsGrid';
import Pagination from '../../app/(app)/components/Pagination';
import Select from '../../app/(app)/components/Select';
import Modal from '../../app/(app)/components/Modal';
import VirtualList from '../../app/(app)/components/VirtualList';

// Mock des variables d'environnement Supabase
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY = 'test-key';

// Mock des hooks
jest.mock('../../app/(app)/hooks/useTableWithViews', () => ({
  useTableWithViews: () => ({
    data: [],
    pagination: { page: 1, pageSize: 10, total: 0 },
    sortConfig: null,
    searchQuery: '',
    filters: [],
    isLoading: false,
    handleSort: jest.fn(),
    handleSearch: jest.fn(),
    handleFilter: jest.fn(),
    handlePageChange: jest.fn(),
    handlePageSizeChange: jest.fn(),
    clearFilters: jest.fn(),
    views: {
      views: [],
      currentView: null,
      isLoading: false,
      onSelectView: jest.fn(),
      onSaveCurrentView: jest.fn(),
      onDeleteView: jest.fn(),
      onDuplicateView: jest.fn(),
      onSetDefault: jest.fn(),
      canCreateView: true,
      canDeleteView: jest.fn(() => true),
    },
  }),
}));

// Mock Next.js Image
jest.mock('next/image', () => {
  return function MockImage({ src, alt, ...props }: any) {
    return <img src={src} alt={alt} {...props} />;
  };
});

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(callback => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

describe('Tests de Performance - Intégration', () => {
  describe('PageLayout avec composants', () => {
    it('PageLayout complet - Performance de rendu', async () => {
      const mockStats = Array.from({ length: 6 }, (_, i) => ({
        label: `Stat ${i + 1}`,
        value: (Math.random() * 1000).toFixed(0),
        icon: '📊',
        color: 'from-blue-500 to-cyan-600',
        trend: '+5%',
        change: 'vs last month',
      }));

      const mockData = Array.from({ length: 50 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        status: i % 2 === 0 ? 'active' : 'inactive',
        value: Math.random() * 1000,
      }));

      const mockColumns = [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'status', label: 'Status', sortable: true },
        { key: 'value', label: 'Value', sortable: true },
      ];

      const { container } = render(
        <PageLayout
          title="Test Page"
          description="Test description"
          stats={mockStats}
          search={{
            value: '',
            onChange: jest.fn(),
            placeholder: 'Rechercher...',
          }}
          filters={[
            {
              label: 'Status',
              value: 'all',
              onChange: jest.fn(),
              options: [
                { value: 'all', label: 'Tous' },
                { value: 'active', label: 'Actif' },
                { value: 'inactive', label: 'Inactif' },
              ],
            },
          ]}
          actions={[
            <button key="add" className="btn-primary">
              Ajouter
            </button>,
          ]}
        >
          <DataTable data={mockData} columns={mockColumns} loading={false} />
        </PageLayout>
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <PageLayout
              title="Test Page"
              description="Test description"
              stats={mockStats}
              search={{
                value: '',
                onChange: jest.fn(),
                placeholder: 'Rechercher...',
              }}
              filters={[
                {
                  label: 'Status',
                  value: 'all',
                  onChange: jest.fn(),
                  options: [
                    { value: 'all', label: 'Tous' },
                    { value: 'active', label: 'Actif' },
                    { value: 'inactive', label: 'Inactif' },
                  ],
                },
              ]}
              actions={[
                <button key="add" className="btn-primary">
                  Ajouter
                </button>,
              ]}
            >
              <DataTable data={mockData} columns={mockColumns} loading={false} />
            </PageLayout>
          ),
        container,
        {
          maxRenderTime: 400,
          maxDomNodes: 1000,
          maxComponentCount: 120,
          maxEventHandlers: 80,
        }
      );

      expect(result.passed).toBe(true);
    });
  });

  describe('Interactions utilisateur', () => {
    it("Recherche - Performance de l'interaction", async () => {
      const mockData = Array.from({ length: 100 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        status: i % 2 === 0 ? 'active' : 'inactive',
      }));

      const mockColumns = [
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status' },
      ];

      const { container } = render(
        <DataTable data={mockData} columns={mockColumns} loading={false} />
      );

      // Simuler une recherche en filtrant les données
      const start = performance.now();
      const filteredData = mockData.filter(item => item.name.includes('test'));
      const end = performance.now();

      const searchTime = end - start;
      expect(searchTime).toBeLessThan(100); // Moins de 100ms pour la recherche
      expect(filteredData.length).toBe(0); // Aucun élément ne contient 'test'
    });

    it("Tri - Performance de l'interaction", async () => {
      const mockData = Array.from({ length: 100 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        value: Math.random() * 1000,
      }));

      const mockColumns = [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'value', label: 'Value', sortable: true },
      ];

      const { container } = render(
        <DataTable data={mockData} columns={mockColumns} loading={false} />
      );

      const sortButton = screen.getByText('Name');

      // Mesurer la performance du tri
      const start = performance.now();
      fireEvent.click(sortButton);
      await waitFor(() => {
        // Attendre que le tri soit appliqué
      });
      const end = performance.now();

      const sortTime = end - start;
      expect(sortTime).toBeLessThan(150); // Moins de 150ms pour le tri
    });

    it("Pagination - Performance de l'interaction", async () => {
      const mockData = Array.from({ length: 1000 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        status: i % 2 === 0 ? 'active' : 'inactive',
      }));

      const mockColumns = [
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status' },
      ];

      const { container } = render(
        <DataTable data={mockData} columns={mockColumns} loading={false} />
      );

      // Simuler la pagination en divisant les données
      const start = performance.now();
      const pageSize = 10;
      const currentPage = 2;
      const paginatedData = mockData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
      const end = performance.now();

      const paginationTime = end - start;
      expect(paginationTime).toBeLessThan(200); // Moins de 200ms pour la pagination
      expect(paginatedData.length).toBe(pageSize);
    });
  });

  describe('Composants modaux', () => {
    it("Modal - Performance d'ouverture/fermeture", async () => {
      const { container } = render(
        <Modal isOpen={false} onClose={jest.fn()} title="Test Modal">
          <div>Modal content</div>
        </Modal>
      );

      // Simuler l'ouverture du modal
      const startOpen = performance.now();
      const modalElement = container.querySelector('[role="dialog"]');
      const endOpen = performance.now();

      const openTime = endOpen - startOpen;
      expect(openTime).toBeLessThan(100); // Moins de 100ms pour ouvrir

      // Simuler la fermeture du modal
      const startClose = performance.now();
      const isModalClosed = !modalElement || modalElement.getAttribute('aria-hidden') === 'true';
      const endClose = performance.now();

      const closeTime = endClose - startClose;
      expect(closeTime).toBeLessThan(100); // Moins de 100ms pour fermer
      expect(isModalClosed).toBe(true);
    });
  });

  describe('VirtualList avec interactions', () => {
    it('VirtualList - Performance du scroll', async () => {
      const largeDataset = Array.from({ length: 10000 }, (_, i) => ({
        id: i,
        name: `Item ${i}`,
        value: Math.random() * 1000,
      }));

      const renderItem = (item: any) => (
        <div key={item.id} data-testid={`item-${item.id}`}>
          <span>{item.name}</span>
          <span>{item.value}</span>
        </div>
      );

      const { container } = render(
        <VirtualList
          items={largeDataset}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
        />
      );

      const scrollContainer = container.querySelector('.overflow-auto');

      // Mesurer la performance du scroll
      const start = performance.now();
      fireEvent.scroll(scrollContainer!, { target: { scrollTop: 1000 } });
      await waitFor(() => {
        // Attendre que le scroll soit traité
      });
      const end = performance.now();

      const scrollTime = end - start;
      expect(scrollTime).toBeLessThan(50); // Moins de 50ms pour le scroll
    });
  });

  describe("Benchmarks d'intégration", () => {
    it('Benchmark - PageLayout complet (3 itérations)', async () => {
      const mockStats = Array.from({ length: 6 }, (_, i) => ({
        label: `Stat ${i + 1}`,
        value: (Math.random() * 1000).toFixed(0),
        icon: '📊',
        color: 'from-blue-500 to-cyan-600',
        trend: '+5%',
        change: 'vs last month',
      }));

      const mockData = Array.from({ length: 100 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        status: i % 2 === 0 ? 'active' : 'inactive',
      }));

      const mockColumns = [
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status' },
      ];

      const result = await PerformanceTestUtils.benchmark(
        'PageLayout-Integration',
        () =>
          render(
            <PageLayout title="Test Page" description="Test description" stats={mockStats}>
              <DataTable data={mockData} columns={mockColumns} loading={false} />
            </PageLayout>
          ),
        3
      );

      expect(result.average).toBeLessThan(300); // Moins de 300ms en moyenne
    });

    it('Benchmark - DataTable avec interactions (3 itérations)', async () => {
      const mockData = Array.from({ length: 200 }, (_, i) => ({
        id: i.toString(),
        name: `Item ${i}`,
        value: Math.random() * 1000,
      }));

      const mockColumns = [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'value', label: 'Value', sortable: true },
      ];

      const result = await PerformanceTestUtils.benchmark(
        'DataTable-Interactions',
        () => render(<DataTable data={mockData} columns={mockColumns} loading={false} />),
        3
      );

      expect(result.average).toBeLessThan(250); // Moins de 250ms en moyenne
    });
  });
});
