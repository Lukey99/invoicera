import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CatalogPage from '../../app/(app)/catalog/page';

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
          <div key={index} data-testid={`item-${index}`}>
            {item.name} - {(item.unitPriceHT / 100).toFixed(2)}€ - {item.vatRate}%
          </div>
        ))}
      </div>
    );
  };
});

describe('CatalogPage', () => {
  it('renders page title', () => {
    render(<CatalogPage />);
    expect(screen.getByText('Catalogue')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<CatalogPage />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('renders action button', () => {
    render(<CatalogPage />);
    expect(screen.getByText('+ Nouveau produit')).toBeInTheDocument();
  });

  it('renders without errors', () => {
    render(<CatalogPage />);
    expect(screen.getByText('Catalogue')).toBeInTheDocument();
  });

  it('loads and displays items after loading', async () => {
    render(<CatalogPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    expect(screen.getByTestId('item-0')).toBeInTheDocument();
    expect(screen.getByTestId('item-1')).toBeInTheDocument();
    expect(screen.getByTestId('item-2')).toBeInTheDocument();
  });

  it('handles search input changes', async () => {
    render(<CatalogPage />);

    await waitFor(() => {
      expect(screen.getByTestId('data-table')).toBeInTheDocument();
    });

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Tee-shirt' } });

    // The search input should reflect the typed value
    expect(searchInput).toHaveValue('Tee-shirt');
  });
});
