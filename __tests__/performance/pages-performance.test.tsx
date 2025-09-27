/**
 * Tests de performance pour les pages
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  PerformanceTestUtils,
  expectPerformanceToBeWithinThresholds,
} from '../utils/performance-test-utils';

// Import des pages à tester
import DashboardPage from '../../app/(app)/dashboard/page';
import ClientsPage from '../../app/(app)/clients/page';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';
import DeliveriesPage from '../../app/(app)/deliveries/page';
import SettingsPage from '../../app/(app)/settings/page';

// Mock des variables d'environnement Supabase
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY = 'test-key';

// Mock des hooks
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: Array.from({ length: 50 }, (_, i) => ({
      id: `inv-${i}`,
      number: `INV-2025-${String(i + 1).padStart(3, '0')}`,
      status: i % 4 === 0 ? 'paid' : i % 4 === 1 ? 'pending' : i % 4 === 2 ? 'overdue' : 'draft',
      amount: Math.random() * 1000,
      client: `Client ${i + 1}`,
      date: new Date().toISOString(),
    })),
    loading: false,
  }),
}));

jest.mock('../../app/(app)/hooks/useDeliveries', () => ({
  useDeliveries: () => ({
    deliveries: Array.from({ length: 30 }, (_, i) => ({
      id: `del-${i}`,
      reference: `LIV-2025-${String(i + 1).padStart(3, '0')}`,
      status: i % 3 === 0 ? 'delivered' : i % 3 === 1 ? 'in_transit' : 'pending',
      client: `Client ${i + 1}`,
      date: new Date().toISOString(),
    })),
    loading: false,
  }),
}));

jest.mock('../../app/(app)/hooks/useClients', () => ({
  useClients: () => ({
    clients: Array.from({ length: 25 }, (_, i) => ({
      id: `client-${i}`,
      name: `Client ${i + 1}`,
      email: `client${i + 1}@example.com`,
      status: i % 2 === 0 ? 'active' : 'inactive',
      totalInvoices: Math.floor(Math.random() * 50),
      totalAmount: Math.random() * 10000,
    })),
    loading: false,
  }),
}));

jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    createDelivery: jest.fn(),
    deliveries: [],
  }),
}));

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

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/dashboard',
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

describe('Tests de Performance - Pages', () => {
  describe('Pages principales', () => {
    it('Dashboard - Performance de rendu', async () => {
      const { container } = render(<DashboardPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<DashboardPage />),
        container,
        {
          maxRenderTime: 300,
          maxDomNodes: 800,
          maxComponentCount: 100,
          maxEventHandlers: 50,
        }
      );

      expect(result.passed).toBe(true);
      expectPerformanceToBeWithinThresholds(result.metrics, {
        maxRenderTime: 300,
        maxDomNodes: 800,
        maxComponentCount: 100,
        maxEventHandlers: 50,
      });
    });

    it('Clients - Performance de rendu', async () => {
      const { container } = render(<ClientsPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<ClientsPage />),
        container,
        {
          maxRenderTime: 250,
          maxDomNodes: 600,
          maxComponentCount: 80,
          maxEventHandlers: 40,
        }
      );

      expect(result.passed).toBe(true);
    });

    it('Invoices - Performance de rendu', async () => {
      const { container } = render(<InvoicesPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<InvoicesPage />),
        container,
        {
          maxRenderTime: 250,
          maxDomNodes: 600,
          maxComponentCount: 80,
          maxEventHandlers: 40,
        }
      );

      expect(result.passed).toBe(true);
    });

    it('Deliveries - Performance de rendu', async () => {
      const { container } = render(<DeliveriesPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<DeliveriesPage />),
        container,
        {
          maxRenderTime: 250,
          maxDomNodes: 600,
          maxComponentCount: 80,
          maxEventHandlers: 40,
        }
      );

      expect(result.passed).toBe(true);
    });

    it('Settings - Performance de rendu', async () => {
      const { container } = render(<SettingsPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<SettingsPage />),
        container,
        {
          maxRenderTime: 200,
          maxDomNodes: 400,
          maxComponentCount: 60,
          maxEventHandlers: 30,
        }
      );

      expect(result.passed).toBe(true);
    });
  });

  describe('Benchmarks de performance des pages', () => {
    it('Benchmark - Dashboard (5 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'Dashboard',
        () => render(<DashboardPage />),
        5
      );

      expect(result.average).toBeLessThan(300); // Moins de 300ms en moyenne
      expect(result.median).toBeLessThan(300); // Médiane inférieure à 300ms
    });

    it('Benchmark - Clients (5 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'Clients',
        () => render(<ClientsPage />),
        5
      );

      expect(result.average).toBeLessThan(250); // Moins de 250ms en moyenne
    });

    it('Benchmark - Invoices (5 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'Invoices',
        () => render(<InvoicesPage />),
        5
      );

      expect(result.average).toBeLessThan(250); // Moins de 250ms en moyenne
    });

    it('Benchmark - Deliveries (5 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'Deliveries',
        () => render(<DeliveriesPage />),
        5
      );

      expect(result.average).toBeLessThan(250); // Moins de 250ms en moyenne
    });

    it('Benchmark - Settings (5 itérations)', async () => {
      const result = await PerformanceTestUtils.benchmark(
        'Settings',
        () => render(<SettingsPage />),
        5
      );

      expect(result.average).toBeLessThan(200); // Moins de 200ms en moyenne
    });
  });

  describe('Tests de performance avec données volumineuses', () => {
    it('Dashboard - Performance avec beaucoup de données', async () => {
      // Mock avec plus de données
      jest.doMock('../../app/(app)/hooks/useInvoices', () => ({
        useInvoices: () => ({
          invoices: Array.from({ length: 500 }, (_, i) => ({
            id: `inv-${i}`,
            number: `INV-2025-${String(i + 1).padStart(3, '0')}`,
            status:
              i % 4 === 0 ? 'paid' : i % 4 === 1 ? 'pending' : i % 4 === 2 ? 'overdue' : 'draft',
            amount: Math.random() * 1000,
            client: `Client ${i + 1}`,
            date: new Date().toISOString(),
          })),
          loading: false,
        }),
      }));

      const { container } = render(<DashboardPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<DashboardPage />),
        container,
        {
          maxRenderTime: 500, // Plus de temps autorisé pour plus de données
          maxDomNodes: 1200,
          maxComponentCount: 150,
          maxEventHandlers: 80,
        }
      );

      expect(result.passed).toBe(true);
    });

    it('Clients - Performance avec beaucoup de clients', async () => {
      // Mock avec plus de clients
      jest.doMock('../../app/(app)/hooks/useClients', () => ({
        useClients: () => ({
          clients: Array.from({ length: 1000 }, (_, i) => ({
            id: `client-${i}`,
            name: `Client ${i + 1}`,
            email: `client${i + 1}@example.com`,
            status: i % 2 === 0 ? 'active' : 'inactive',
            totalInvoices: Math.floor(Math.random() * 50),
            totalAmount: Math.random() * 10000,
          })),
          loading: false,
        }),
      }));

      const { container } = render(<ClientsPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<ClientsPage />),
        container,
        {
          maxRenderTime: 400, // Plus de temps autorisé pour plus de données
          maxDomNodes: 1000,
          maxComponentCount: 120,
          maxEventHandlers: 60,
        }
      );

      expect(result.passed).toBe(true);
    });
  });

  describe('Tests de performance avec états de chargement', () => {
    it('Dashboard - Performance en état de chargement', async () => {
      // Mock avec loading true
      jest.doMock('../../app/(app)/hooks/useInvoices', () => ({
        useInvoices: () => ({
          invoices: [],
          loading: true,
        }),
      }));

      const { container } = render(<DashboardPage />);

      const result = await PerformanceTestUtils.measureComponentPerformance(
        () => render(<DashboardPage />),
        container,
        {
          maxRenderTime: 150, // Moins de temps car moins de contenu
          maxDomNodes: 200,
          maxComponentCount: 30,
          maxEventHandlers: 10,
        }
      );

      expect(result.passed).toBe(true);
    });
  });
});
