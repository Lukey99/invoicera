// Mock du client Supabase
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: {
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
      data: [],
      error: null,
    })),
  },
}));

import { InvoiceService } from '../../app/(app)/lib/supabase/invoices';
import { mockInvoices } from '../setup/supabase-mock';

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
      expect(result).toHaveLength(2);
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

    it("devrait retourner null si la facture n'existe pas", async () => {
      // Arrange
      const invoiceId = 'non-existent-id';
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: { message: 'Not found' },
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getById(invoiceId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('devrait créer une nouvelle facture', async () => {
      // Arrange
      const newInvoiceData = {
        number: 'INV-2025-004',
        status: 'open',
        customer: 'Nouveau Client',
        total: 50000,
        currency: 'eur',
      };
      const createdInvoice = {
        id: '550e8400-e29b-41d4-a716-446655440004',
        ...newInvoiceData,
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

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
      const result = await InvoiceService.create(newInvoiceData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(createdInvoice);
    });

    it('devrait gérer les erreurs lors de la création', async () => {
      // Arrange
      const newInvoiceData = {
        number: 'INV-2025-004',
        status: 'open',
        customer: 'Nouveau Client',
        total: 50000,
        currency: 'eur',
      };
      const mockError = new Error('Erreur de création');
      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: mockError,
            }),
          }),
        }),
      });

      // Act & Assert
      await expect(InvoiceService.create(newInvoiceData)).rejects.toThrow('Erreur de création');
    });
  });

  describe('update', () => {
    it('devrait mettre à jour une facture', async () => {
      // Arrange
      const invoiceId = '550e8400-e29b-41d4-a716-446655440001';
      const updateData = {
        status: 'paid',
        paid_at: '2025-01-25T15:00:00Z',
      };
      const updatedInvoice = {
        ...mockInvoices[0],
        ...updateData,
        updated_at: '2025-01-25T15:00:00Z',
      };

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

  describe('getByStatus', () => {
    it('devrait récupérer les factures par statut', async () => {
      // Arrange
      const status = 'paid';
      const paidInvoices = mockInvoices.filter(invoice => invoice.status === status);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: paidInvoices,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getByStatus(status);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(paidInvoices);
      expect(result).toHaveLength(1);
    });
  });

  describe('getPaid', () => {
    it('devrait récupérer les factures payées', async () => {
      // Arrange
      const paidInvoices = mockInvoices.filter(invoice => invoice.paid_at !== null);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          not: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: paidInvoices,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getPaid();

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(paidInvoices);
    });
  });

  describe('getWithoutDelivery', () => {
    it('devrait récupérer les factures sans livraison', async () => {
      // Arrange
      const invoicesWithoutDelivery = mockInvoices.filter(
        invoice => invoice.paid_at !== null && invoice.delivery_id === null
      );
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          not: jest.fn().mockReturnValue({
            is: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: invoicesWithoutDelivery,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.getWithoutDelivery();

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(invoicesWithoutDelivery);
    });
  });

  describe('search', () => {
    it('devrait rechercher des factures', async () => {
      // Arrange
      const query = 'Boutique';
      const searchResults = mockInvoices.filter(invoice => invoice.customer?.includes(query));
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          or: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: searchResults,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await InvoiceService.search(query);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('invoices');
      expect(result).toEqual(searchResults);
    });
  });
});
