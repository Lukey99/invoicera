import React from 'react';
import { render, screen } from '@testing-library/react';
import DataTable from '../../app/(app)/components/DataTable';

const mockData = [
  { id: '1', name: 'Test Item 1', status: 'active' },
  { id: '2', name: 'Test Item 2', status: 'inactive' },
];

const mockColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
];

describe('DataTable', () => {
  it('renders table with data', () => {
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        loading={false}
      />
    );

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Test Item 1')).toBeInTheDocument();
    expect(screen.getByText('Test Item 2')).toBeInTheDocument();
  });

  it('renders empty state when no data', () => {
    render(
      <DataTable
        data={[]}
        columns={mockColumns}
        loading={false}
        emptyState={{
          icon: '📝',
          title: 'No data',
          description: 'No items found',
        }}
      />
    );

    expect(screen.getByText('No data')).toBeInTheDocument();
    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('renders loading state', () => {
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        loading={true}
      />
    );

    // Vérifier que le skeleton de chargement est affiché
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
  });
});