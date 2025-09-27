/**
 * Setup spécifique pour les tests de performance
 */

// Mock des variables d'environnement Supabase AVANT tout import
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY = 'test-key';

// Mock de Supabase client
jest.mock('../../lib/supabase/client', () => ({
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
      })),
    })),
  },
  testConnection: jest.fn(() => Promise.resolve(true)),
}));

// Mock de Supabase SSR
jest.mock('@supabase/ssr', () => ({
  createBrowserClient: jest.fn(() => ({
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
      })),
    })),
  })),
}));

// Mock de Next.js Image
jest.mock('next/image', () => {
  return function MockImage({ src, alt, ...props }) {
    return React.createElement('img', { src, alt, ...props });
  };
});

// Mock de Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/dashboard',
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(callback => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock Performance API si nécessaire
if (!global.performance) {
  global.performance = {
    now: jest.fn(() => Date.now()),
    getEntriesByType: jest.fn(() => []),
    mark: jest.fn(),
    measure: jest.fn(),
  };
}
