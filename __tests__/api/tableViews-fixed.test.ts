// Mock du client Supabase
const mockSupabaseClient = {
  from: jest.fn(),
};

jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { TableViewService } from '../../app/(app)/lib/supabase/tableViews';

// Données de test
const mockView = {
  id: '850e8400-e29b-41d4-a716-446655440001',
  name: 'Toutes les factures',
  description: 'Vue complète de toutes les factures',
  table_id: 'invoices',
  is_default: true,
  is_public: false,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
  created_by: null,
  config: {
    visibleColumns: ['number', 'customer', 'total', 'status'],
    columnOrder: ['number', 'customer', 'total', 'status'],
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

const mockData = [mockView];

describe('TableViewService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getByTableId', () => {
    it('devrait récupérer toutes les vues pour une table', async () => {
      // Arrange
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
      const result = await TableViewService.getByTableId('invoices');

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: mockView.id,
        name: mockView.name,
        tableId: mockView.table_id,
        isDefault: mockView.is_default,
        isPublic: mockView.is_public,
        createdAt: mockView.created_at,
        updatedAt: mockView.updated_at,
      });
    });
  });

  describe('getById', () => {
    it('devrait récupérer une vue par ID', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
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
      expect(result).toMatchObject({
        id: mockView.id,
        name: mockView.name,
        tableId: mockView.table_id,
        isDefault: mockView.is_default,
        isPublic: mockView.is_public,
        createdAt: mockView.created_at,
        updatedAt: mockView.updated_at,
      });
    });

    it("devrait retourner null si la vue n'existe pas", async () => {
      // Arrange
      const viewId = 'non-existent-id';
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: { code: 'PGRST116' },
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
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
        created_by: null,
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
      expect(result).toMatchObject({
        id: createdView.id,
        name: createdView.name,
        tableId: createdView.table_id,
        isDefault: createdView.is_default,
        isPublic: createdView.is_public,
        createdAt: createdView.created_at,
        updatedAt: createdView.updated_at,
      });
    });
  });

  describe('update', () => {
    it('devrait mettre à jour une vue', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const updateData = {
        name: 'Vue mise à jour',
        config: {
          visibleColumns: ['number', 'customer'],
          columnOrder: ['number', 'customer'],
          filters: [],
          searchQuery: '',
          searchFields: ['number'],
          sortConfig: null,
          pageSize: 20,
          density: 'compact',
          showRowNumbers: true,
          stripedRows: false,
        },
      };

      const updatedView = {
        ...mockView,
        ...updateData,
        updated_at: '2025-01-25T10:00:00Z',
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
      expect(result).toMatchObject({
        id: updatedView.id,
        name: updatedView.name,
        tableId: updatedView.table_id,
        isDefault: updatedView.is_default,
        isPublic: updatedView.is_public,
        createdAt: updatedView.created_at,
        updatedAt: updatedView.updated_at,
      });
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

  describe('duplicate', () => {
    it('devrait dupliquer une vue existante', async () => {
      // Arrange
      const viewId = '850e8400-e29b-41d4-a716-446655440001';
      const newName = 'Vue dupliquée';

      // Mock getById
      mockSupabaseClient.from.mockReturnValueOnce({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: mockView,
              error: null,
            }),
          }),
        }),
      });

      // Mock create
      const duplicatedView = {
        id: '850e8400-e29b-41d4-a716-446655440003',
        ...mockView,
        name: newName,
        is_default: false,
        is_public: false,
        created_at: '2025-01-25T10:00:00Z',
        updated_at: '2025-01-25T10:00:00Z',
      };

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
      expect(result).toMatchObject({
        id: duplicatedView.id,
        name: duplicatedView.name,
        tableId: duplicatedView.table_id,
        isDefault: duplicatedView.is_default,
        isPublic: duplicatedView.is_public,
        createdAt: duplicatedView.created_at,
        updatedAt: duplicatedView.updated_at,
      });
    });
  });

  describe('search', () => {
    it('devrait rechercher des vues', async () => {
      // Arrange
      const query = 'factures';
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          or: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: mockData,
              error: null,
            }),
          }),
        }),
      });

      // Act
      const result = await TableViewService.search(query);

      // Assert
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('table_views');
      expect(result).toHaveLength(1);
    });

    it('devrait rechercher des vues pour une table spécifique', async () => {
      // Arrange
      const query = 'factures';
      const tableId = 'invoices';
      mockSupabaseClient.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          or: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              order: jest.fn().mockResolvedValue({
                data: mockData,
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
      expect(result).toHaveLength(1);
    });
  });
});
