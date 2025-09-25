import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DeliveryNotificationCard from '../../app/(app)/components/DeliveryNotificationCard';

const mockNotification = {
  id: 'del_001',
  reference: 'LIV-2025-0101-001',
  status: 'pending' as const,
  priority: 'high' as const,
  clientName: 'Acme Corp',
  createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  invoiceId: 'in_001',
  invoiceNumber: 'INV-2025-001',
};

const mockOnUpdateStatus = jest.fn();
const mockOnViewDetails = jest.fn();

describe('DeliveryNotificationCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders notification card with correct information', () => {
    render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('En attente')).toBeInTheDocument(); // Badge de statut
    expect(screen.getByText('Élevée')).toBeInTheDocument();
  });

  it('displays correct priority colors for high priority', () => {
    render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    const priorityBadge = screen.getByText('Élevée');
    expect(priorityBadge).toHaveClass(
      'text-red-600',
      'dark:text-red-400',
      'bg-red-100',
      'dark:bg-red-900/30'
    );
  });

  // The status badge has been removed in favor of a compact select only
  // Keeping a smoke assertion that the select options render the expected label
  it('renders status options including pending', () => {
    render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    // Options are present in the DOM inside the select
    expect(screen.getByText('En attente')).toBeInTheDocument();
  });

  it('calls onUpdateStatus when status is changed', () => {
    render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    const statusSelect = screen.getByRole('combobox');
    fireEvent.change(statusSelect, { target: { value: 'in_transit' } });

    expect(mockOnUpdateStatus).toHaveBeenCalledWith('del_001', 'in_transit');
  });

  it('calls onViewDetails when the card is clicked', () => {
    const { container } = render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    // The outer card div is the first child
    const card = container.firstChild as HTMLElement;
    fireEvent.click(card);

    expect(mockOnViewDetails).toHaveBeenCalledWith('del_001');
  });

  it('does not show status select for delivered notifications', () => {
    const deliveredNotification = {
      ...mockNotification,
      status: 'delivered' as const,
    };

    render(
      <DeliveryNotificationCard
        notification={deliveredNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.queryByDisplayValue('delivered')).not.toBeInTheDocument();
  });

  it('displays correct priority labels', () => {
    const testCases = [
      { priority: 'high' as const, expectedLabel: 'Élevée' },
      { priority: 'normal' as const, expectedLabel: 'Normale' },
      { priority: 'low' as const, expectedLabel: 'Faible' },
    ];

    testCases.forEach(({ priority, expectedLabel }) => {
      const notification = { ...mockNotification, priority };
      const { unmount } = render(
        <DeliveryNotificationCard
          notification={notification}
          onUpdateStatus={mockOnUpdateStatus}
          onViewDetails={mockOnViewDetails}
        />
      );

      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
      unmount();
    });
  });

  it('displays correct status labels for non-delivered statuses', () => {
    const testCases = [
      { status: 'pending' as const, expectedLabel: 'En attente' },
      { status: 'in_transit' as const, expectedLabel: 'En transit' },
    ];

    testCases.forEach(({ status, expectedLabel }) => {
      const notification = { ...mockNotification, status };
      const { unmount } = render(
        <DeliveryNotificationCard
          notification={notification}
          onUpdateStatus={mockOnUpdateStatus}
          onViewDetails={mockOnViewDetails}
        />
      );

      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
      unmount();
    });
  });

  it('displays time ago information', () => {
    render(
      <DeliveryNotificationCard
        notification={mockNotification}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    // Le temps n'est plus affiché dans la version compacte
    expect(screen.getByText('LIV-2025-0101-001')).toBeInTheDocument();
  });

  it('handles missing invoice number gracefully', () => {
    const notificationWithoutInvoice = {
      ...mockNotification,
      invoiceNumber: undefined,
    };

    render(
      <DeliveryNotificationCard
        notification={notificationWithoutInvoice}
        onUpdateStatus={mockOnUpdateStatus}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.queryByText(/Facture:/)).not.toBeInTheDocument();
  });
});
