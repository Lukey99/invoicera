/**
 * Tests de performance pour les composants
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  PerformanceTestUtils,
  expectPerformanceToBeWithinThresholds,
} from '../utils/performance-test-utils';

// Import des composants à tester
import DataTable from '../../app/(app)/components/DataTable';
import KpiCard from '../../app/(app)/components/KpiCard';
import StatusPill from '../../app/(app)/components/StatusPill';
import EmptyState from '../../app/(app)/components/EmptyState';
import Toolbar from '../../app/(app)/components/Toolbar';
import PageHeader from '../../app/(app)/components/PageHeader';
import PageLayout from '../../app/(app)/components/PageLayout';
import MetricsGrid from '../../app/(app)/components/MetricsGrid';
import Pagination from '../../app/(app)/components/Pagination';
import Select from '../../app/(app)/components/Select';
import Modal from '../../app/(app)/components/Modal';
import OptimizedImage from '../../app/(app)/components/OptimizedImage';
import VirtualList from '../../app/(app)/components/VirtualList';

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

describe('Tests de Performance - Composants', () => {
  describe('Composants simples', () => {
    it('KpiCard - Performance de rendu', async () => {
      const { container } = render(
        <KpiCard
          label="Test KPI"
          value="100"
          icon="📊"
          color="from-blue-500 to-cyan-600"
          trend="+5%"
          change="vs last month"
        />
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <KpiCard
              label="Test KPI"
              value="100"
              icon="📊"
              color="from-blue-500 to-cyan-600"
              trend="+5%"
              change="vs last month"
            />
          ),
        container,
        { maxRenderTime: 50, maxDomNodes: 20 }
      );

      expect(result.passed).toBe(true);
      expectPerformanceToBeWithinThresholds(result.metrics, {
        maxRenderTime: 50,
        maxDomNodes: 20,
      });
    });

    it('StatusPill - Performance de rendu', async () => {
      const { container } = render(<StatusPill status="paid" />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<StatusPill status="paid" />),
        container,
        { maxRenderTime: 30, maxDomNodes: 10 }
      );

      expect(result.passed).toBe(true);
    });

    it('EmptyState - Performance de rendu', async () => {
      const { container } = render(
        <EmptyState
          icon="📭"
          title="Aucune donnée"
          description="Il n'y a pas de données à afficher"
        />
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <EmptyState
              icon="📭"
              title="Aucune donnée"
              description="Il n'y a pas de données à afficher"
            />
          ),
        container,
        { maxRenderTime: 40, maxDomNodes: 15 }
      );

      expect(result.passed).toBe(true);
    });
  });

  describe('Composants complexes', () => {
    it('DataTable - Performance avec données', async () => {
      const mockData = Array.from({ length: 100 }, (_, i) => ({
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
        <DataTable data={mockData} columns={mockColumns} loading={false} />
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<DataTable data={mockData} columns={mockColumns} loading={false} />),
        container,
        { maxRenderTime: 200, maxDomNodes: 500, maxComponentCount: 50 }
      );

      expect(result.passed).toBe(true);
    });

    it('MetricsGrid - Performance avec métriques', async () => {
      const mockMetrics = Array.from({ length: 12 }, (_, i) => ({
        label: `Metric ${i + 1}`,
        value: (Math.random() * 1000).toFixed(0),
        icon: '📊',
        color: 'from-blue-500 to-cyan-600',
        trend: '+5%',
        change: 'vs last month',
      }));

      const { container } = render(<MetricsGrid metrics={mockMetrics} />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<MetricsGrid metrics={mockMetrics} />),
        container,
        { maxRenderTime: 150, maxDomNodes: 200, maxComponentCount: 30 }
      );

      expect(result.passed).toBe(true);
    });

    it('VirtualList - Performance avec grande liste', async () => {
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

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <VirtualList
              items={largeDataset}
              itemHeight={50}
              containerHeight={300}
              renderItem={renderItem}
            />
          ),
        container,
        { maxRenderTime: 200, maxDomNodes: 100, maxComponentCount: 20 } // Ajusté pour VirtualList
      );

      if (!result.passed) {
        console.log('❌ VirtualList - Métriques:', result.metrics);
        console.log('❌ Violations:', result.violations);
      }

      expect(result.passed).toBe(true);
    });
  });

  describe('Composants avec interactions', () => {
    it('Toolbar - Performance avec filtres', async () => {
      const mockFilters = [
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
        {
          label: 'Type',
          value: 'all',
          onChange: jest.fn(),
          options: [
            { value: 'all', label: 'Tous' },
            { value: 'type1', label: 'Type 1' },
            { value: 'type2', label: 'Type 2' },
          ],
        },
      ];

      const { container } = render(
        <Toolbar
          searchValue=""
          onSearchChange={jest.fn()}
          filters={mockFilters}
          onFilterChange={jest.fn()}
          actions={[]}
        />
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <Toolbar
              searchValue=""
              onSearchChange={jest.fn()}
              filters={mockFilters}
              onFilterChange={jest.fn()}
              actions={[]}
            />
          ),
        container,
        { maxRenderTime: 80, maxDomNodes: 50, maxEventHandlers: 20 }
      );

      expect(result.passed).toBe(true);
    });

    it('Select - Performance avec options', async () => {
      const options = Array.from({ length: 100 }, (_, i) => ({
        value: i.toString(),
        label: `Option ${i}`,
      }));

      const { container } = render(
        <Select
          value=""
          onChange={jest.fn()}
          options={options}
          placeholder="Sélectionner une option"
        />
      );

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () =>
          render(
            <Select
              value=""
              onChange={jest.fn()}
              options={options}
              placeholder="Sélectionner une option"
            />
          ),
        container,
        { maxRenderTime: 60, maxDomNodes: 30 }
      );

      expect(result.passed).toBe(true);
    });
  });

  describe('Benchmarks de performance', () => {
    it('Benchmark - KpiCard (10 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'KpiCard',
        () =>
          render(
            <KpiCard
              label="Test KPI"
              value="100"
              icon="📊"
              color="from-blue-500 to-cyan-600"
              trend="+5%"
              change="vs last month"
            />
          ),
        10
      );

      expect(result.average).toBeLessThan(50); // Moins de 50ms en moyenne
      expect(result.median).toBeLessThan(50); // Médiane inférieure à 50ms
    });

    it('Benchmark - DataTable avec 100 éléments (5 itérations)', async () => {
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
        'DataTable-100-items',
        () => render(<DataTable data={mockData} columns={mockColumns} loading={false} />),
        5
      );

      expect(result.average).toBeLessThan(200); // Moins de 200ms en moyenne
    });
  });
});
