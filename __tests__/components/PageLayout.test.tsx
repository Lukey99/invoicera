import { render, screen } from '@testing-library/react';
import PageLayout from '../../app/(app)/components/PageLayout';

describe('PageLayout', () => {
  it('renders title and children', () => {
    render(
      <PageLayout title="Test Page">
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Test Page')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <PageLayout title="Test Page" description="Test description">
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Test description')).toBeInTheDocument();
  });

  it('renders stats when provided', () => {
    const mockStats = [
      {
        title: 'Total items',
        value: 10,
        change: { value: 5, type: 'increase' as const, period: 'ce mois' },
        icon: '📊',
        color: 'blue' as const,
        trend: { value: 5, direction: 'up' as const },
        description: "Nombre total d'éléments",
      },
    ];

    render(
      <PageLayout title="Test Page" stats={mockStats}>
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Total items')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('renders search when provided', () => {
    const mockOnChange = jest.fn();
    render(
      <PageLayout
        title="Test Page"
        search={{ value: 'test', onChange: mockOnChange, placeholder: 'Search...' }}
      >
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });

  it('renders filters when provided', () => {
    const mockOnChange = jest.fn();
    render(
      <PageLayout
        title="Test Page"
        filters={[
          {
            label: 'Status',
            value: '',
            onChange: mockOnChange,
            options: [{ value: '', label: 'All' }],
          },
        ]}
      >
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders actions when provided', () => {
    render(
      <PageLayout title="Test Page" actions={<button>Test Action</button>}>
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Test Action')).toBeInTheDocument();
  });

  it('accepts custom className prop', () => {
    // This test verifies the component accepts the className prop without errors
    render(
      <PageLayout title="Test Page" className="custom-class">
        <div>Test Content</div>
      </PageLayout>
    );
    expect(screen.getByText('Test Page')).toBeInTheDocument();
  });
});
