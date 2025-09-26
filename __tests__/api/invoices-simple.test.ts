import { mockSupabaseClient, mockInvoices } from '../setup/supabase-mock-simple';

// Mock du client Supabase
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { InvoiceService } from '../../app/(app)/lib/supabase/invoices';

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
