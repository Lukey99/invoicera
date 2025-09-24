import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';

// Mock the components
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children, title, search, filters }: any) {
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
        {filters &&
          filters.map((filter: any, index: number) => (
            <select
              key={index}
              value={filter.value}
              onChange={e => filter.onChange(e.target.value)}
              data-testid="filter-select"
            >
              {filter.options.map((option: any) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}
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
          <div>{emptyState.icon}</div>
          <h3>{emptyState.title}</h3>
          <p>{emptyState.description}</p>
        </div>
      );
    }
    return (
      <div data-testid="data-table">
        {data.map((item: any, index: number) => (
          <div key={index} data-testid={`invoice-${index}`}>
            {item.number || item.id} - {item.customer} - {(item.total / 100).toFixed(2)}€
          </div>
        ))}
      </div>
    );
  };
});

describe('InvoicesPage', () => {
  it('renders page title', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('Factures Stripe')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<InvoicesPage />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('renders filter select', () => {
    render(<InvoicesPage />);
    expect(screen.getByTestId('filter-select')).toBeInTheDocument();
  });

  it('renders without errors', () => {
    render(<InvoicesPage />);
    expect(screen.getByText('Factures Stripe')).toBeInTheDocument();
  });

  it('loads and displays invoices after loading', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    expect(screen.getByTestId('invoice-0')).toBeInTheDocument();
    expect(screen.getByTestId('invoice-1')).toBeInTheDocument();
  });

  it('handles search input changes', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Acme' } });

    // The search input should update
    expect(searchInput).toHaveValue('Acme');
  });

  it('filters invoices by status', async () => {
    render(<InvoicesPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    const filterSelect = screen.getByTestId('filter-select');
    fireEvent.change(filterSelect, { target: { value: 'paid' } });

    // The filter should update the displayed invoices
    expect(screen.getByTestId('invoice-0')).toBeInTheDocument();
  });
});
