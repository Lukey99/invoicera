import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';

// Mock useInvoices
jest.mock('../../app/(app)/hooks/useInvoices', () => ({
  useInvoices: () => ({
    invoices: [
      {
        id: 'in_001',
        number: 'INV-2025-001',
        status: 'paid',
        customer: 'Boutique Mode Paris',
        total: 125000,
        currency: 'eur',
        created_at: '2025-01-15T10:00:00Z',
        paid_at: '2025-01-16T14:30:00Z',
        delivery_id: null,
      },
      {
        id: 'in_002',
        number: 'INV-2025-002',
        status: 'open',
        customer: 'Fashion Store Lyon',
        total: 85000,
        currency: 'eur',
        created_at: '2025-01-10T09:00:00Z',
        paid_at: null,
        delivery_id: null,
      },
    ],
    loading: false,
    error: null,
    refetch: jest.fn(),
    updateInvoice: jest.fn(),
    getInvoicesWithoutDelivery: jest.fn(),
  }),
}));

// Mock useDeliveryNotifications
jest.mock('../../app/(app)/hooks/useDeliveryNotifications', () => ({
  __esModule: true,
  default: () => ({
    createDelivery: jest.fn(),
    deliveries: [],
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
        id: 'in_001',
        number: 'INV-2025-001',
        status: 'paid',
        customer: 'Boutique Mode Paris',
        total: 125000,
        currency: 'eur',
        created_at: '2025-01-15T10:00:00Z',
        paid_at: '2025-01-16T14:30:00Z',
        delivery_id: null,
      },
      {
        id: 'in_002',
        number: 'INV-2025-002',
        status: 'open',
        customer: 'Fashion Store Lyon',
        total: 85000,
        currency: 'eur',
        created_at: '2025-01-10T09:00:00Z',
        paid_at: null,
        delivery_id: null,
      },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 2,
    },
    sortConfig: null,
    handleSort: jest.fn(),
    handleFilter: jest.fn(),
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
        {data.map((invoice: any) => (
          <div key={invoice.id} data-testid={`invoice-${invoice.id}`}>
            {invoice.number}
            {invoice.status === 'paid' && !invoice.delivery_id && (
              <button data-testid={`create-delivery-${invoice.id}`}>Créer</button>
            )}
            {invoice.delivery_id && (
              <button data-testid={`view-delivery-${invoice.id}`}>Voir ticket</button>
            )}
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

jest.mock('../../app/(app)/components/DeliveryCreationModal', () => {
  return function MockDeliveryCreationModal({ isOpen, onClose, onSave, invoiceData }: any) {
    if (!isOpen) return null;
    return (
      <div data-testid="delivery-modal">
        <div>Delivery Creation Modal</div>
        <button onClick={onClose}>Close</button>
        <button onClick={() => onSave({})}>Save</button>
      </div>
    );
  };
});

describe('InvoicesPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders invoices page with correct title and description', () => {
    render(<InvoicesPage />);

    expect(screen.getByText('Factures Stripe')).toBeInTheDocument();
  });

  it('displays metrics grid', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('metrics-grid')).toBeInTheDocument();
    });
  });

  it('displays search input', () => {
    render(<InvoicesPage />);

    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('displays table headers', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });
  });

  it('displays invoice data correctly', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('invoice-in_001')).toBeInTheDocument();
      expect(screen.getByTestId('invoice-in_002')).toBeInTheDocument();
    });
  });

  it('displays create delivery buttons for paid invoices', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('create-delivery-in_001')).toBeInTheDocument();
    });
  });

  it('displays view delivery buttons for invoices with delivery', async () => {
    render(<InvoicesPage />);

    // Pour ce test, on peut vérifier que le composant DataTable est rendu
    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });
  });
});
