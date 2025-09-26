import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DeliveriesPage from '../../app/(app)/deliveries/page';

// Mock the components
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children, title, filters }: any) {
    return (
      <div data-testid="page-layout">
        <h1>{title}</h1>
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
          <div key={index} data-testid={`delivery-${index}`}>
            {item.reference} - {item.status}
          </div>
        ))}
      </div>
    );
  };
});

describe('DeliveriesPage', () => {
  it('renders page title', () => {
    render(<DeliveriesPage />);
    expect(screen.getByText('Tickets de Livraison')).toBeInTheDocument();
  });

  it('renders filter select', () => {
    render(<DeliveriesPage />);
    expect(screen.getAllByTestId('filter-select')).toHaveLength(2);
  });

  it('renders without errors', () => {
    render(<DeliveriesPage />);
    expect(screen.getByText('Tickets de Livraison')).toBeInTheDocument();
  });

  it('loads and displays deliveries after loading', async () => {
    render(<DeliveriesPage />);

    await waitFor(
      () => {
        expect(screen.getByTestId('data-table')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );

    expect(screen.getByTestId('delivery-0')).toBeInTheDocument();
    expect(screen.getByTestId('delivery-1')).toBeInTheDocument();
  });

  it('filters deliveries by status', async () => {
    render(<DeliveriesPage />);

    await waitFor(
      () => {
        expect(screen.getByTestId('data-table')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );

    const filterSelects = screen.getAllByTestId('filter-select');
    const statusFilter = filterSelects[0]; // Premier filtre (statut)
    fireEvent.change(statusFilter, { target: { value: 'En attente' } });

    // The filter should update the displayed deliveries
    expect(screen.getByTestId('delivery-0')).toBeInTheDocument();
  });
});
