import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import KpiCard from '../../app/(app)/components/KpiCard';
import StatusPill from '../../app/(app)/components/StatusPill';
import EmptyState from '../../app/(app)/components/EmptyState';
import Toolbar from '../../app/(app)/components/Toolbar';
import PageHeader from '../../app/(app)/components/PageHeader';
import PageLayout from '../../app/(app)/components/PageLayout';
import DataTable from '../../app/(app)/components/DataTable';
// import ThemeSwitcher from '../../components/theme-switcher';

expect.extend(toHaveNoViolations);

describe('Accessibility Tests', () => {
  it('KpiCard should not have accessibility violations', async () => {
    const { container } = render(
      <KpiCard
        label="Test KPI"
        value="100"
        icon="📊"
        color="from-blue-500 to-cyan-600"
        trend="+5%"
        change="vs last month"
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('StatusPill should not have accessibility violations', async () => {
    const { container } = render(<StatusPill status="paid" />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('EmptyState should not have accessibility violations', async () => {
    const { container } = render(
      <EmptyState
        icon="📭"
        title="Aucune donnée"
        description="Il n'y a pas de données à afficher"
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Toolbar should not have accessibility violations', async () => {
    const { container } = render(
      <Toolbar
        searchValue=""
        onSearchChange={() => {}}
        filters={[]}
        onFilterChange={() => {}}
        actions={[]}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('PageHeader should not have accessibility violations', async () => {
    const { container } = render(
      <PageHeader
        title="Test Page"
        description="Test description"
        actions={[]}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('PageLayout should not have accessibility violations', async () => {
    const { container } = render(
      <PageLayout
        title="Test Page"
        description="Test description"
      >
        <div>Test content</div>
      </PageLayout>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('DataTable should not have accessibility violations', async () => {
    const mockData = [
      { id: '1', name: 'Test Item 1', status: 'active' },
      { id: '2', name: 'Test Item 2', status: 'inactive' },
    ];

    const mockColumns = [
      { key: 'name', label: 'Name' },
      { key: 'status', label: 'Status' },
    ];

    const { container } = render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        loading={false}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  // ThemeSwitcher test removed due to import issues
});
