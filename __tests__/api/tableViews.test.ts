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

import { TableViewService } from '../../app/(app)/lib/supabase/tableViews';
import { mockTableViews } from '../setup/supabase-mock';

describe('TableViewService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getByTableId', () => {
    it('devrait récupérer toutes les vues pour une table', async () => {
      // Arrange
      const tableId = 'invoices';
      const mockData = mockTableViews;
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: mockData,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.getByTableId(tableId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(mockData);
      expect(result).toHaveLength(1);
    });

    it('devrait gérer les erreurs lors de la récupération', async () => {
      // Arrange
      const tableId = 'invoices';
      const mockError = new Error('Erreur de base de données');
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: null,
              error: mockError,
            }),
          }),
        }),
      });

      // Act & Assert
      await expect(TableViewService.getByTableId(tableId)).rejects.toThrow(
        'Erreur de base de données'
      );
    });
  });

  describe('getById', () => {
    it('devrait récupérer une vue par ID', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const mockView = mockTableViews[0];
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockView,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.getById(viewId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(mockView);
    });

    it("devrait retourner null si la vue n'existe pas", async () => {
      // Arrange
      const viewId = 'non-existent-id';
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
      const result = await TableViewService.getById(viewId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('devrait créer une nouvelle vue', async () => {
      // Arrange
      const newViewData = {
        name: 'Nouvelle Vue',
        description: 'Description de la nouvelle vue',
        table_id: 'invoices',
        is_default: false,
        is_public: false,
        config: {
          visibleColumns: ['number', 'customer', 'total'],
          columnOrder: ['number', 'customer', 'total'],
          filters: [],
          searchQuery: '',
          searchFields: ['number', 'customer'],
          sortConfig: null,
          pageSize: 10,
          density: 'normal',
          showRowNumbers: false,
          stripedRows: true,
        },
      };
      const createdView = {
        id: '850e8400-e29b-41d4-a716-446655440002',
        ...newViewData,
        created_by: null,
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: createdView,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.create(newViewData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(createdView);
    });

    it('devrait gérer les erreurs lors de la création', async () => {
      // Arrange
      const newViewData = {
        name: 'Nouvelle Vue',
        table_id: 'invoices',
        config: {
          visibleColumns: ['number', 'customer'],
          columnOrder: ['number', 'customer'],
          filters: [],
          searchQuery: '',
          searchFields: ['number'],
          sortConfig: null,
          pageSize: 10,
          density: 'normal',
          showRowNumbers: false,
          stripedRows: true,
        },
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
      await expect(TableViewService.create(newViewData)).rejects.toThrow('Erreur de création');
    });
  });

  describe('update', () => {
    it('devrait mettre à jour une vue', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const updateData = {
        name: 'Vue mise à jour',
        description: 'Description mise à jour',
      };
      const updatedView = {
        ...mockTableViews[0],
        ...updateData,
        updated_at: '2025-01-25T15:00:00Z',
      };

      mockSupabaseClient.from.mockReturnValue({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: updatedView,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.update(viewId, updateData);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(updatedView);
    });
  });

  describe('delete', () => {
    it('devrait supprimer une vue', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      mockSupabaseClient.from.mockReturnValue({
        delete: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      // Act
      await TableViewService.delete(viewId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
    });
  });

  describe('getDefaultByTableId', () => {
    it('devrait récupérer la vue par défaut pour une table', async () => {
      // Arrange
      const tableId = 'invoices';
      const defaultView = mockTableViews[0];
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: defaultView,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.getDefaultByTableId(tableId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(defaultView);
    });

    it("devrait retourner null si aucune vue par défaut n'existe", async () => {
      // Arrange
      const tableId = 'invoices';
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
      const result = await TableViewService.getDefaultByTableId(tableId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('setAsDefault', () => {
    it('devrait définir une vue comme par défaut', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const tableId = 'invoices';

      // Mock pour désactiver les autres vues par défaut
      mockSupabaseClient.from.mockReturnValueOnce({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockResolvedValue({
              data: null,
              error: null,
            }),
          }),
        }),
      });

      // Mock pour définir la nouvelle vue par défaut
      mockSupabaseClient.from.mockReturnValueOnce({
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      // Act
      await TableViewService.setAsDefault(viewId, tableId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(mockSupabaseClient.from).toHaveBeenCalledTimes(2);
    });
  });

  describe('getPublicByTableId', () => {
    it('devrait récupérer les vues publiques pour une table', async () => {
      // Arrange
      const tableId = 'invoices';
      const publicViews = mockTableViews.filter(view => view.is_public);
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: publicViews,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.getPublicByTableId(tableId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(publicViews);
    });
  });

  describe('duplicate', () => {
    it('devrait dupliquer une vue', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const newName = 'Vue dupliquée';
      const originalView = mockTableViews[0];
      const duplicatedView = {
        id: '850e8400-e29b-41d4-a716-446655440003',
        ...originalView,
        name: newName,
        is_default: false,
        is_public: false,
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

      // Mock pour récupérer la vue originale
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: originalView,
              error: null,
            }),
          }),
        }),
      });

      // Mock pour créer la vue dupliquée
      mockSupabaseClient.from.mockReturnValueOnce({
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: duplicatedView,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.duplicate(viewId, newName);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(duplicatedView);
    });

    it("devrait gérer les erreurs si la vue à dupliquer n'existe pas", async () => {
      // Arrange
      const viewId = 'non-existent-id';
      const newName = 'Vue dupliquée';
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

      // Act & Assert
      await expect(TableViewService.duplicate(viewId, newName)).rejects.toThrow('Vue non trouvée');
    });
  });

  describe('search', () => {
    it('devrait rechercher des vues', async () => {
      // Arrange
      const query = 'Toutes';
      const searchResults = mockTableViews.filter(view => view.name.includes(query));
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
      const result = await TableViewService.search(query);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(searchResults);
    });

    it('devrait rechercher des vues pour une table spécifique', async () => {
      // Arrange
      const query = 'Toutes';
      const tableId = 'invoices';
      const searchResults = mockTableViews.filter(
        view => view.name.includes(query) && view.table_id === tableId
      );
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          or: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: searchResults,
                error: null,
              }),
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.search(query, tableId);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toEqual(searchResults);
    });
  });
});
