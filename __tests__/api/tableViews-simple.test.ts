import { mockSupabaseClient, mockTableViews } from '../setup/supabase-mock-simple';

// Mock du client Supabase
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
}));

import { TableViewService } from '../../app/(app)/lib/supabase/tableViews';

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
      // Le service transforme snake_case en camelCase, donc on attend le format transformé
      expect(result).toEqual([
        {
          id: '850e8400-e29b-41d4-a716-446655440001',
          name: 'Toutes les factures',
          description: 'Vue complète de toutes les factures',
          tableId: 'invoices', // snake_case -> camelCase
          isDefault: true, // snake_case -> camelCase
          isPublic: false, // snake_case -> camelCase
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
          createdAt: '2025-01-01T00:00:00Z', // snake_case -> camelCase
          updatedAt: '2025-01-01T00:00:00Z', // snake_case -> camelCase
        },
      ]);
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
      expect(result).toEqual({
        id: '850e8400-e29b-41d4-a716-446655440001',
        name: 'Toutes les factures',
        description: 'Vue complète de toutes les factures',
        tableId: 'invoices',
        isDefault: true,
        isPublic: false,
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
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z',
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
      expect(result).toEqual({
        id: '850e8400-e29b-41d4-a716-446655440002',
        name: 'Nouvelle Vue',
        description: 'Description de la nouvelle vue',
        tableId: 'invoices',
        isDefault: false,
        isPublic: false,
        config: {
          visibleColumns: ['number', 'customer', 'total'],
          columnOrder: ['number', 'customer', 'total'],
          filters: [],
          searchQuery: '',
          searchFields: ['number'],
          sortConfig: null,
          pageSize: 20,
          density: 'compact',
          showRowNumbers: true,
          stripedRows: false,
        },
        createdAt: '2025-01-25T10:00:00Z',
        updatedAt: '2025-01-25T10:00:00Z',
      });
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
      expect(result).toEqual([
        {
          id: '850e8400-e29b-41d4-a716-446655440001',
          name: 'Toutes les factures',
          description: 'Vue complète de toutes les factures',
          tableId: 'invoices',
          isDefault: true,
          isPublic: false,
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
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-01T00:00:00Z',
        },
      ]);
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
      expect(result).toEqual([
        {
          id: '850e8400-e29b-41d4-a716-446655440001',
          name: 'Toutes les factures',
          description: 'Vue complète de toutes les factures',
          tableId: 'invoices',
          isDefault: true,
          isPublic: false,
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
          createdAt: '2025-01-01T00:00:00Z',
          updatedAt: '2025-01-01T00:00:00Z',
        },
      ]);
    });
  });
});
