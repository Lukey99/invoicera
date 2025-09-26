import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DeliveriesPage from '../../app/(app)/deliveries/page';

// Mock useDeliveries
jest.mock('../../app/(app)/hooks/useDeliveries', () => ({
  useDeliveries: () => ({
    deliveries: [
      {
        id: 'del_001',
        reference: 'LIV-2025-00001',
        status: 'in_transit',
        stripe_invoice_ref_id: 'in_001',
        collection: 'Printemps 2025',
        season: 'Printemps',
        supplier: 'Textile Paris',
        order_quantity: 150,
        delivery_date: '2025-01-20T00:00:00Z',
        category: 'Femme',
        priority: 'high',
        assignee: 'Jean Dupont',
        created_by: null,
        created_at: '2025-01-15T10:00:00Z',
        updated_at: '2025-01-15T10:00:00Z',
      },
      {
        id: 'del_002',
        reference: 'LIV-2025-00002',
        status: 'delivered',
        stripe_invoice_ref_id: 'in_002',
        collection: 'Été 2025',
        season: 'Été',
        supplier: 'Mode Lyon',
        order_quantity: 200,
        delivery_date: '2025-01-18T00:00:00Z',
        category: 'Homme',
        priority: 'medium',
        assignee: 'Marie Martin',
        created_by: null,
        created_at: '2025-01-10T09:00:00Z',
        updated_at: '2025-01-18T14:30:00Z',
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
    updateDeliveryStatus: jest.fn(),
  }),
}));

// Mock useTableViews
jest.mock('../../app/(app)/hooks/useTableViews', () => ({
  useTableViews: () => ({
    views: [],
    loading: false,
    createView: jest.fn(),
    updateView: jest.fn(),
    deleteView: jest.fn(),
    duplicateView: jest.fn(),
    setAsDefault: jest.fn(),
  }),
}));

// Mock the components
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children, title, search, actions }: any) {
    return (
      <div data-testid="page-layout">
        <h1>{title}</h1>
        {search && (
          <input
            placeholder={search.placeholder}
            value={search.value}
            onChange={e => search.onChange(e.target.value)}
            data-testid="search-input"
          />
        )}
        {actions}
        {children}
      </div>
    );
  };
});

jest.mock('../../app/(app)/components/DataTable', () => {
  return function MockDataTable({ data, loading, emptyState }: any) {
    if (loading) return <div data-testid="loading">Loading...</div>;
    if (data.length === 0 && emptyState) {
      return (
        <div data-testid="empty-state">
          <div>{emptyState.title}</div>
          <div>{emptyState.description}</div>
        </div>
      );
    }
    return (
      <div data-testid="data-table">
        {data.map((delivery: any) => (
          <div key={delivery.id} data-testid={`delivery-${delivery.id}`}>
            {delivery.reference}
          </div>
        ))}
      </div>
    );
  };
});

jest.mock('../../app/(app)/components/MetricsGrid', () => {
  return function MockMetricsGrid({ stats }: any) {
    return (
      <div data-testid="metrics-grid">
        {stats.map((stat: any, index: number) => (
          <div key={index} data-testid={`metric-${index}`}>
            {stat.title}: {stat.value}
          </div>
        ))}
      </div>
    );
  };
});

jest.mock('../../app/(app)/components/Pagination', () => {
  return function MockPagination({ currentPage, totalPages, onPageChange }: any) {
    return (
      <div data-testid="pagination">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          data-testid="prev-page"
        >
          Previous
        </button>
        <span data-testid="current-page">{currentPage}</span>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          data-testid="next-page"
        >
          Next
        </button>
      </div>
    );
  };
});

describe('DeliveriesPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders deliveries page with correct title', () => {
    render(<DeliveriesPage />);
    
    expect(screen.getByText('Tickets de Livraison')).toBeInTheDocument();
  });

  it('displays deliveries data correctly', async () => {
    render(<DeliveriesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('delivery-del_001')).toBeInTheDocument();
      expect(screen.getByTestId('delivery-del_002')).toBeInTheDocument();
    });
  });

  it('handles search input changes', async () => {
    render(<DeliveriesPage />);

    const searchInput = screen.getByTestId('search-input');
    
    fireEvent.change(searchInput, { target: { value: 'LIV-2025' } });
    
    expect(searchInput).toHaveValue('LIV-2025');
  });

  it('displays metrics correctly', async () => {
    render(<DeliveriesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('metrics-grid')).toBeInTheDocument();
    });
  });

  it('handles pagination correctly', async () => {
    render(<DeliveriesPage />);

    await waitFor(() => {
      const pagination = screen.getByTestId('pagination');
      expect(pagination).toBeInTheDocument();
    });
  });
});
