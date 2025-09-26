import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DeliveryCreationModal from '../../app/(app)/components/DeliveryCreationModal';

// Mock du composant Modal
jest.mock('../../app/(app)/components/Modal', () => {
  return function MockModal({ children, isOpen, onClose, title, description }: any) {
    if (!isOpen) return null;
    return (
      <div data-testid="modal">
        <div data-testid="modal-title">{title}</div>
        <div data-testid="modal-description">{description}</div>
        {children}
        <button onClick={onClose} data-testid="modal-close">
          Close
        </button>
      </div>
    );
  };
});

describe('DeliveryCreationModal', () => {
  const mockOnClose = jest.fn();
  const mockOnSave = jest.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSave: mockOnSave,
  };

  const invoiceData = {
    id: 'in_001',
    number: 'INV-2025-001',
    customer: 'Acme Corp',
    total: 12500,
    currency: 'EUR',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders modal when open', () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Créer une livraison');
  });

  it('does not render when closed', () => {
    render(<DeliveryCreationModal {...defaultProps} isOpen={false} />);

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('displays invoice data when provided', () => {
    render(<DeliveryCreationModal {...defaultProps} invoiceData={invoiceData} />);

    expect(screen.getByText('Facture source')).toBeInTheDocument();
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
    expect(screen.getByText('125.00 EUR')).toBeInTheDocument();
  });

  it('pre-fills form with invoice data', () => {
    render(<DeliveryCreationModal {...defaultProps} invoiceData={invoiceData} />);

    expect(screen.getByDisplayValue('Acme Corp')).toBeInTheDocument();
    // Check for invoice data in the display section instead of form fields
    expect(screen.getByText('INV-2025-001')).toBeInTheDocument();
  });

  it('generates reference when button is clicked', () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    const generateButton = screen.getByText('Générer');
    fireEvent.click(generateButton);

    const referenceInput = screen.getByDisplayValue(/LIV-\d{4}-\d{4}-\d{3}/);
    expect(referenceInput).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    const submitButton = screen.getByText('Créer la livraison');
    fireEvent.click(submitButton);

    await waitFor(
      () => {
        expect(screen.getByText('La référence est requise')).toBeInTheDocument();
        expect(screen.getByText('Le nom du client est requis')).toBeInTheDocument();
        expect(screen.getByText("L'adresse est requise")).toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('submits form with valid data', async () => {
    render(<DeliveryCreationModal {...defaultProps} invoiceData={invoiceData} />);

    // Fill required fields
    fireEvent.change(screen.getByPlaceholderText('LIV-2025-0101-001'), {
      target: { value: 'LIV-2025-0101-001' },
    });
    fireEvent.change(screen.getByPlaceholderText('123 Rue de la Paix'), {
      target: { value: '123 Rue de la Paix' },
    });
    fireEvent.change(screen.getByPlaceholderText('Paris'), {
      target: { value: 'Paris' },
    });
    fireEvent.change(screen.getByPlaceholderText('75001'), {
      target: { value: '75001' },
    });

    const submitButton = screen.getByText('Créer la livraison');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          reference: 'LIV-2025-0101-001',
          clientName: 'Acme Corp',
          address: expect.objectContaining({
            street: '123 Rue de la Paix',
            city: 'Paris',
            postalCode: '75001',
          }),
        })
      );
    });
  });

  it('calls onClose when cancel button is clicked', () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    const cancelButton = screen.getByText('Annuler');
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('calls onClose when modal close button is clicked', () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    const closeButton = screen.getByTestId('modal-close');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('updates form fields correctly', () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    const referenceInput = screen.getByPlaceholderText('LIV-2025-0101-001');
    fireEvent.change(referenceInput, { target: { value: 'LIV-2025-0101-001' } });
    expect(referenceInput).toHaveValue('LIV-2025-0101-001');

    const clientNameInput = screen.getByPlaceholderText('Nom du client');
    fireEvent.change(clientNameInput, { target: { value: 'Test Client' } });
    expect(clientNameInput).toHaveValue('Test Client');
  });

  it('clears errors when user starts typing', async () => {
    render(<DeliveryCreationModal {...defaultProps} />);

    // Trigger validation error
    const submitButton = screen.getByText('Créer la livraison');
    fireEvent.click(submitButton);

    await waitFor(
      () => {
        expect(screen.getByText('La référence est requise')).toBeInTheDocument();
      },
      { timeout: 10000 }
    );

    // Start typing to clear error
    const referenceInput = screen.getByPlaceholderText('LIV-2025-0101-001');
    fireEvent.change(referenceInput, { target: { value: 'LIV-2025-0101-001' } });

    await waitFor(
      () => {
        expect(screen.queryByText('La référence est requise')).not.toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });
});
