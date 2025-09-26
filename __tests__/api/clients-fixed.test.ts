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

import { ClientService } from '../../app/(app)/lib/supabase/clients';

describe('ClientService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('devrait récupérer tous les clients', async () => {
      // Arrange
      const mockData = [
        { id: '1', name: 'Client 1', email: 'client1@test.com' },
        { id: '2', name: 'Client 2', email: 'client2@test.com' }
      ];
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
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
    });

    it('devrait gérer les erreurs', async () => {
      // Arrange
      const mockError = new Error('Erreur de base de données');
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          order: jest.fn().mockReturnValue({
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
      const clientId = '1';
      const mockClient = { id: '1', name: 'Client 1', email: 'client1@test.com' };
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockReturnValue({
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
  });

  describe('create', () => {
    it('devrait créer un nouveau client', async () => {
      // Arrange
      const newClient = { name: 'Nouveau Client', email: 'nouveau@test.com' };
      const createdClient = { id: '3', ...newClient };
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockReturnValue({
              data: createdClient,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await ClientService.create(newClient);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('clients');
      expect(result).toEqual(createdClient);
    });
  });

  describe('update', () => {
    it('devrait mettre à jour un client', async () => {
      // Arrange
      const clientId = '1';
      const updateData = { name: 'Client Modifié' };
      const updatedClient = { id: '1', ...updateData };
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockReturnValue({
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
      const clientId = '1';
      
      (mockSupabaseClient.from as jest.Mock).mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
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
});
