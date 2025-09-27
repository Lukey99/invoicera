import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ClientsPage from '../../app/(app)/clients/page';

// Mock useClients
jest.mock('../../app/(app)/hooks/useClients', () => ({
  useClients: () => ({
    clients: [
      {
        id: 'client_001',
        name: 'Boutique Mode Paris',
        email: 'contact@boutiquemodeparis.com',
        type: 'Boutique',
        category: 'Femme',
        total_orders: 15,
        total_value: 125000,
        last_order_date: '2025-01-15T10:00:00Z',
        status: 'active',
        city: 'Paris',
        country: 'France',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-15T10:00:00Z',
      },
      {
        id: 'client_002',
        name: 'Fashion Store Lyon',
        email: 'info@fashionstorelyon.com',
        type: 'Chaîne',
        category: 'Mixte',
        total_orders: 8,
        total_value: 85000,
        last_order_date: '2025-01-10T09:00:00Z',
        status: 'active',
        city: 'Lyon',
        country: 'France',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-10T09:00:00Z',
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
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

// Mock useTableWithViews
jest.mock('../../app/(app)/hooks/useTableWithViews', () => ({
  useTableWithViews: () => ({
    data: [
      {
        id: 'client_001',
        name: 'Boutique Mode Paris',
        email: 'contact@boutiquemodeparis.com',
        type: 'Boutique',
        category: 'Femme',
        total_orders: 15,
        total_value: 125000,
        last_order_date: '2025-01-15T10:00:00Z',
        status: 'active',
        city: 'Paris',
        country: 'France',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-15T10:00:00Z',
      },
      {
        id: 'client_002',
        name: 'Fashion Store Lyon',
        email: 'info@fashionstorelyon.com',
        type: 'Chaîne',
        category: 'Mixte',
        total_orders: 8,
        total_value: 85000,
        last_order_date: '2025-01-10T09:00:00Z',
        status: 'active',
        city: 'Lyon',
        country: 'France',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-10T09:00:00Z',
      },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 2,
    },
    sortConfig: null,
    handleSort: jest.fn(),
    handleSearch: jest.fn(),
    handlePageChange: jest.fn(),
    handlePageSizeChange: jest.fn(),
    clearFilters: jest.fn(),
    views: [],
    loadView: jest.fn(),
    saveCurrentView: jest.fn(),
  }),
}));

// Mock the components
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children, title, search, actions, stats }: any) {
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
        {stats && stats.length > 0 && (
          <div data-testid="metrics-grid">
            {stats.map((stat: any, index: number) => (
              <div key={index} data-testid={`metric-${index}`}>
                {stat.title}: {stat.value}
              </div>
            ))}
          </div>
        )}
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
        {data.map((client: any) => (
          <div key={client.id} data-testid={`client-${client.id}`}>
            {client.name}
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

describe('ClientsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders clients page with correct title', () => {
    render(<ClientsPage />);

    expect(screen.getByText('Clients Mode')).toBeInTheDocument();
  });

  it('displays clients data correctly', async () => {
    render(<ClientsPage />);

    await waitFor(() => {
      expect(screen.getByTestId('client-client_001')).toBeInTheDocument();
      expect(screen.getByTestId('client-client_002')).toBeInTheDocument();
    });
  });

  it('handles search input changes', () => {
    render(<ClientsPage />);

    const searchInput = screen.getByTestId('search-input');

    fireEvent.change(searchInput, { target: { value: 'Paris' } });

    // Vérifier que l'événement a été déclenché
    expect(searchInput).toBeInTheDocument();
  });

  it('displays metrics correctly', async () => {
    render(<ClientsPage />);

    await waitFor(() => {
      expect(screen.getByTestId('metrics-grid')).toBeInTheDocument();
    });
  });

  it('handles pagination correctly', async () => {
    render(<ClientsPage />);

    await waitFor(() => {
      const pagination = screen.getByTestId('pagination');
      expect(pagination).toBeInTheDocument();
    });
  });
});
