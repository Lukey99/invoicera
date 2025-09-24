import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import DashboardPage from '../../app/(app)/dashboard/page';
import InvoicesPage from '../../app/(app)/stripe/invoices/page';
import DeliveriesPage from '../../app/(app)/deliveries/page';
import ClientsPage from '../../app/(app)/clients/page';
import CatalogPage from '../../app/(app)/catalog/page';
import SettingsPage from '../../app/(app)/settings/page';

expect.extend(toHaveNoViolations);

describe('Accessibility Tests - Pages', () => {
  it('Dashboard page should not have accessibility violations', async () => {
    const { container } = render(<DashboardPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Invoices page should not have accessibility violations', async () => {
    const { container } = render(<InvoicesPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Deliveries page should not have accessibility violations', async () => {
    const { container } = render(<DeliveriesPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Clients page should not have accessibility violations', async () => {
    const { container } = render(<ClientsPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Catalog page should not have accessibility violations', async () => {
    const { container } = render(<CatalogPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Settings page should not have accessibility violations', async () => {
    const { container } = render(<SettingsPage />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
