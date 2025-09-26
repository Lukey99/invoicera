// Mock simple de Supabase pour les tests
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
        is: jest.fn(() => ({
          order: jest.fn(() => ({
            data: [],
            error: null,
          })),
        })),
      })),
      or: jest.fn(() => ({
        order: jest.fn(() => ({
          data: [],
          error: null,
        })),
        eq: jest.fn(() => ({
          order: jest.fn(() => ({
            data: [],
            error: null,
          })),
        })),
      })),
      lt: jest.fn(() => ({
        neq: jest.fn(() => ({
          order: jest.fn(() => ({
            data: [],
            error: null,
          })),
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
    data: [],
    error: null,
  })),
};

// Mock du module @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}));

// Mock du client Supabase
jest.mock('../../app/(app)/lib/supabase/client', () => ({
  supabase: mockSupabaseClient,
  testConnection: jest.fn(() => Promise.resolve(true)),
}));

// Données de test
export const mockInvoices = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    number: 'INV-2025-001',
    status: 'paid',
    customer: 'Boutique Mode Paris',
    total: 125000,
    currency: 'eur',
    created_at: '2025-01-15T10:00:00Z',
    paid_at: '2025-01-16T14:30:00Z',
    delivery_id: '650e8400-e29b-41d4-a716-446655440001',
    stripe_invoice_id: 'stripe_in_001',
    created_by: null,
    updated_at: '2025-01-16T14:30:00Z',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    number: 'INV-2025-002',
    status: 'open',
    customer: 'Fashion Store Lyon',
    total: 85000,
    currency: 'eur',
    created_at: '2025-01-10T09:00:00Z',
    paid_at: null,
    delivery_id: null,
    stripe_invoice_id: 'stripe_in_002',
    created_by: null,
    updated_at: '2025-01-10T09:00:00Z',
  },
];

export const mockDeliveries = [
  {
    id: '650e8400-e29b-41d4-a716-446655440001',
    reference: 'LIV-2025-00001',
    status: 'in_transit',
    stripe_invoice_ref_id: '550e8400-e29b-41d4-a716-446655440001',
    collection: 'Printemps 2025',
    season: 'Printemps/Été',
    supplier: 'Textile Paris',
    order_quantity: 2500,
    delivery_date: '2025-03-15',
    category: 'Femme',
    priority: 'high',
    assignee: 'Marie Dubois',
    created_by: null,
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: '650e8400-e29b-41d4-a716-446655440002',
    reference: 'LIV-2025-00002',
    status: 'delivered',
    stripe_invoice_ref_id: '550e8400-e29b-41d4-a716-446655440003',
    collection: 'Été 2025',
    season: 'Printemps/Été',
    supplier: 'Textile Junior',
    order_quantity: 5000,
    delivery_date: '2025-01-20',
    category: 'Enfant',
    priority: 'high',
    assignee: 'Alexandre Petit',
    created_by: null,
    created_at: '2025-01-18T16:45:00Z',
    updated_at: '2025-01-20T09:00:00Z',
  },
];

export const mockClients = [
  {
    id: '750e8400-e29b-41d4-a716-446655440001',
    name: 'Boutique Mode Paris',
    email: 'contact@boutiquemodeparis.com',
    type: 'Boutique',
    category: 'Femme',
    total_orders: 15,
    total_value: 125000,
    last_order_date: '2025-01-15T10:00:00Z',
    status: 'active',
    city: 'Paris',
    country: 'France',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: '750e8400-e29b-41d4-a716-446655440002',
    name: 'Fashion Store Lyon',
    email: 'info@fashionstorelyon.com',
    type: 'Chaîne',
    category: 'Mixte',
    total_orders: 8,
    total_value: 85000,
    last_order_date: '2025-01-10T09:00:00Z',
    status: 'active',
    city: 'Lyon',
    country: 'France',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-10T09:00:00Z',
  },
];

export const mockTableViews = [
  {
    id: '850e8400-e29b-41d4-a716-446655440001',
    name: 'Toutes les factures',
    description: 'Vue complète de toutes les factures',
    table_id: 'invoices',
    is_default: true,
    is_public: false,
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
    created_by: null,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

export { mockSupabaseClient };
