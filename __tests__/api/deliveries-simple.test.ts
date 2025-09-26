import { mockSupabaseClient, mockDeliveries } from '../setup/supabase-mock-simple';

// Mock du client Supabase
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { DeliveryService } from '../../app/(app)/lib/supabase/deliveries';

describe('DeliveryService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('devrait récupérer toutes les livraisons', async () => {
      // Arrange
      const mockData = mockDeliveries;
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockData,
            error: null,
          }),
        }),
      });

      // Act
      const result = await DeliveryService.getAll();

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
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
      await expect(DeliveryService.getAll()).rejects.toThrow('Erreur de base de données');
    });
  });

  describe('getById', () => {
    it('devrait récupérer une livraison par ID', async () => {
      // Arrange
      const deliveryId = '650e8400-e29b-41d4-a716-446655440001';
      const mockDelivery = mockDeliveries[0];
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockDelivery,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await DeliveryService.getById(deliveryId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
      expect(result).toEqual(mockDelivery);
    });

    it("devrait retourner null si la livraison n'existe pas", async () => {
      // Arrange
      const deliveryId = 'non-existent-id';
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
      const result = await DeliveryService.getById(deliveryId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('devrait créer une nouvelle livraison', async () => {
      // Arrange
      const newDeliveryData = {
        reference: 'LIV-2025-00004',
        status: 'pending',
        collection: 'Hiver 2025',
        supplier: 'Nouveau Fournisseur',
        order_quantity: 1000,
        category: 'Homme',
        priority: 'medium' as const,
      };
      const createdDelivery = {
        id: '650e8400-e29b-41d4-a716-446655440004',
        ...newDeliveryData,
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: createdDelivery,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await DeliveryService.create(newDeliveryData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
      expect(result).toEqual(createdDelivery);
    });
  });

  describe('getByStatus', () => {
    it('devrait récupérer les livraisons par statut', async () => {
      // Arrange
      const status = 'in_transit';
      const inTransitDeliveries = mockDeliveries.filter(delivery => delivery.status === status);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: inTransitDeliveries,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await DeliveryService.getByStatus(status);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
      expect(result).toEqual(inTransitDeliveries);
      expect(result).toHaveLength(1);
    });
  });

  describe('search', () => {
    it('devrait rechercher des livraisons', async () => {
      // Arrange
      const query = 'Printemps';
      const searchResults = mockDeliveries.filter(delivery => delivery.collection?.includes(query));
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
      const result = await DeliveryService.search(query);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
      expect(result).toEqual(searchResults);
    });
  });

  describe('updateStatus', () => {
    it("devrait mettre à jour le statut d'une livraison", async () => {
      // Arrange
      const deliveryId = '650e8400-e29b-41d4-a716-446655440001';
      const newStatus = 'delivered';
      const updatedDelivery = {
        ...mockDeliveries[0],
        status: newStatus,
        updated_at: '2025-01-25T15:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: updatedDelivery,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await DeliveryService.updateStatus(deliveryId, newStatus);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('deliveries');
      expect(result).toEqual(updatedDelivery);
    });
  });
});
