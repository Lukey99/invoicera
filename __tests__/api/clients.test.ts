// Mock du client Supabase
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
};

jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { ClientService } from '../../app/(app)/lib/supabase/clients';
import { mockClients } from '../setup/supabase-mock';

describe('ClientService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('devrait récupérer tous les clients', async () => {
      // Arrange
      const mockData = mockClients;
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockResolvedValue({
            data: mockData,
            error: null,
          }),
        }),
      });

      // Act
      const result = await ClientService.getAll();

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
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
      await expect(ClientService.getAll()).rejects.toThrow('Erreur de base de données');
    });
  });

  describe('getById', () => {
    it('devrait récupérer un client par ID', async () => {
      // Arrange
      const clientId = '750e8400-e29b-41d4-a716-446655440001';
      const mockClient = mockClients[0];
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockClient,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.getById(clientId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(mockClient);
    });

    it("devrait retourner null si le client n'existe pas", async () => {
      // Arrange
      const clientId = 'non-existent-id';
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
      const result = await ClientService.getById(clientId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('devrait créer un nouveau client', async () => {
      // Arrange
      const newClientData = {
        name: 'Nouveau Client',
        email: 'contact@nouveauclient.com',
        type: 'Boutique',
        category: 'Femme',
        city: 'Lille',
        country: 'France',
      };
      const createdClient = {
        id: '750e8400-e29b-41d4-a716-446655440004',
        ...newClientData,
        total_orders: 0,
        total_value: 0,
        status: 'active',
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: createdClient,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.create(newClientData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(createdClient);
    });

    it('devrait gérer les erreurs lors de la création', async () => {
      // Arrange
      const newClientData = {
        name: 'Nouveau Client',
        email: 'contact@nouveauclient.com',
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
      await expect(ClientService.create(newClientData)).rejects.toThrow('Erreur de création');
    });
  });

  describe('update', () => {
    it('devrait mettre à jour un client', async () => {
      // Arrange
      const clientId = '750e8400-e29b-41d4-a716-446655440001';
      const updateData = {
        name: 'Boutique Mode Paris - Mis à jour',
        email: 'nouveau@boutiquemodeparis.com',
      };
      const updatedClient = {
        ...mockClients[0],
        ...updateData,
        updated_at: '2025-01-25T15:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: updatedClient,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.update(clientId, updateData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(updatedClient);
    });
  });

  describe('delete', () => {
    it('devrait supprimer un client', async () => {
      // Arrange
      const clientId = '750e8400-e29b-41d4-a716-446655440001';
      mockSupabaseClient.from.mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      // Act
      await ClientService.delete(clientId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
    });
  });

  describe('getByStatus', () => {
    it('devrait récupérer les clients par statut', async () => {
      // Arrange
      const status = 'active';
      const activeClients = mockClients.filter(client => client.status === status);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: activeClients,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.getByStatus(status);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(activeClients);
      expect(result).toHaveLength(2);
    });
  });

  describe('getByType', () => {
    it('devrait récupérer les clients par type', async () => {
      // Arrange
      const type = 'Boutique';
      const boutiqueClients = mockClients.filter(client => client.type === type);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: boutiqueClients,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.getByType(type);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(boutiqueClients);
      expect(result).toHaveLength(1);
    });
  });

  describe('getByCategory', () => {
    it('devrait récupérer les clients par catégorie', async () => {
      // Arrange
      const category = 'Femme';
      const femmeClients = mockClients.filter(client => client.category === category);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: femmeClients,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.getByCategory(category);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(femmeClients);
      expect(result).toHaveLength(1);
    });
  });

  describe('search', () => {
    it('devrait rechercher des clients', async () => {
      // Arrange
      const query = 'Paris';
      const searchResults = mockClients.filter(client => client.city?.includes(query));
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
      const result = await ClientService.search(query);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(searchResults);
    });
  });

  describe('updateStats', () => {
    it("devrait mettre à jour les statistiques d'un client", async () => {
      // Arrange
      const clientId = '750e8400-e29b-41d4-a716-446655440001';
      const totalOrders = 20;
      const totalValue = 150000;
      const lastOrderDate = '2025-01-25T10:00:00Z';
      const updatedClient = {
        ...mockClients[0],
        total_orders: totalOrders,
        total_value: totalValue,
        last_order_date: lastOrderDate,
        updated_at: '2025-01-25T15:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: updatedClient,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.updateStats(
        clientId,
        totalOrders,
        totalValue,
        lastOrderDate
      );

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(updatedClient);
    });
  });

  describe('getMostActive', () => {
    it('devrait récupérer les clients les plus actifs', async () => {
      // Arrange
      const limit = 5;
      const mostActiveClients = mockClients
        .sort((a, b) => b.total_value - a.total_value)
        .slice(0, limit);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue({
              data: mostActiveClients,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.getMostActive(limit);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(mostActiveClients);
      expect(result).toHaveLength(2);
    });
  });
});
