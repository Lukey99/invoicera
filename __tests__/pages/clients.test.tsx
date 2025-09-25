import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ClientsPage from '../../app/(app)/clients/page';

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
          <div>{emptyState.icon}</div>
          <h3>{emptyState.title}</h3>
          <p>{emptyState.description}</p>
        </div>
      );
    }
    return (
      <div data-testid="data-table">
        {data.map((item: any, index: number) => (
          <div key={index} data-testid={`client-${index}`}>
            {item.name} - {item.email}
          </div>
        ))}
      </div>
    );
  };
});

describe('ClientsPage', () => {
  it('renders page title', () => {
    render(<ClientsPage />);
    expect(screen.getByText('Clients')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<ClientsPage />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('renders action button', () => {
    render(<ClientsPage />);
    expect(screen.getByText('+ Nouveau client')).toBeInTheDocument();
  });

  it('renders without errors', () => {
    render(<ClientsPage />);
    expect(screen.getByText('Clients')).toBeInTheDocument();
  });

  it('loads and displays clients after loading', async () => {
    render(<ClientsPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    expect(screen.getByTestId('client-0')).toBeInTheDocument();
    expect(screen.getByTestId('client-1')).toBeInTheDocument();
    expect(screen.getByTestId('client-2')).toBeInTheDocument();
  });

  it('handles search input changes', async () => {
    render(<ClientsPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Acme' } });

    // The search input should reflect the typed value
    expect(searchInput).toHaveValue('Acme');
  });
});
