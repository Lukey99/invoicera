// Mock du client Supabase - doit être défini avant les imports
const mockSupabaseClient = {
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn(() => ({
          data: null,
          error: null,
        })),
        order: jest.fn(() => ({
          data: [],
          error: null,
        })),
        limit: jest.fn(() => ({
          data: [],
          error: null,
        })),
        data: [],
        error: null,
      })),
      order: jest.fn(() => ({
        data: [],
        error: null,
      })),
      limit: jest.fn(() => ({
        data: [],
        error: null,
      })),
      not: jest.fn(() => ({
        order: jest.fn(() => ({
          data: [],
          error: null,
        })),
      })),
      is: jest.fn(() => ({
        order: jest.fn(() => ({
          data: [],
          error: null,
        })),
      })),
      or: jest.fn(() => ({
        order: jest.fn(() => ({
          data: [],
          error: null,
        })),
      })),
      data: [],
      error: null,
    })),
    insert: jest.fn(() => ({
      select: jest.fn(() => ({
        single: jest.fn(() => ({
          data: null,
          error: null,
        })),
        data: [],
        error: null,
      })),
      data: [],
      error: null,
    })),
    update: jest.fn(() => ({
      eq: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => ({
            data: null,
            error: null,
          })),
          data: [],
          error: null,
        })),
        data: [],
        error: null,
      })),
      data: [],
      error: null,
    })),
    delete: jest.fn(() => ({
      eq: jest.fn(() => ({
        data: [],
        error: null,
      })),
      data: [],
      error: null,
    })),
  })),
};

// Mock doit être défini avant l'import
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { InvoiceService } from '../../app/(app)/lib/supabase/invoices';
import { mockInvoices } from '../setup/supabase-mock-simple';

describe('InvoiceService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('devrait récupérer toutes les factures', async () => {
      // Arrange
      const mockData = mockInvoices;
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockData,
            error: null,
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getAll();

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(mockData);
    });

    it('devrait gérer les erreurs lors de la récupération', async () => {
      // Arrange
      const mockError = new Error('Erreur de base de données');
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: null,
            error: mockError,
          }),
        }),
      });

      // Act & Assert
      await expect(InvoiceService.getAll()).rejects.toThrow('Erreur de base de données');
    });
  });

  describe('getById', () => {
    it('devrait récupérer une facture par ID', async () => {
      // Arrange
      const invoiceId = '550e8400-e29b-41d4-a716-446655440001';
      const mockInvoice = mockInvoices[0];
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockInvoice,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getById(invoiceId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(mockInvoice);
    });
  });

  describe('create', () => {
    it('devrait créer une nouvelle facture', async () => {
      // Arrange
      const newInvoice = {
        number: 'INV-2025-003',
        status: 'open',
        customer: 'Nouveau Client',
        total: 100000,
        currency: 'eur',
        stripe_invoice_id: 'stripe_in_003',
      };
      const createdInvoice = { id: 'new-invoice-id', ...newInvoice };
      
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: createdInvoice,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.create(newInvoice);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(createdInvoice);
    });
  });

  describe('update', () => {
    it('devrait mettre à jour une facture', async () => {
      // Arrange
      const invoiceId = '550e8400-e29b-41d4-a716-446655440001';
      const updateData = { status: 'paid' };
      const updatedInvoice = { ...mockInvoices[0], ...updateData };
      
      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: updatedInvoice,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.update(invoiceId, updateData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(updatedInvoice);
    });
  });

  describe('delete', () => {
    it('devrait supprimer une facture', async () => {
      // Arrange
      const invoiceId = '550e8400-e29b-41d4-a716-446655440001';
      mockSupabaseClient.from.mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      // Act
      await InvoiceService.delete(invoiceId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
    });
  });
});