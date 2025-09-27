/**
 * Configuration des tests de performance
 */

module.exports = {
  // Seuils de performance par type de composant
  thresholds: {
    // Composants simples (KpiCard, StatusPill, etc.)
    simple: {
      maxRenderTime: 50,
      maxDomNodes: 20,
      maxComponentCount: 10,
      maxEventHandlers: 5,
    },

    // Composants moyens (DataTable, Toolbar, etc.)
    medium: {
      maxRenderTime: 100,
      maxDomNodes: 100,
      maxComponentCount: 30,
      maxEventHandlers: 20,
    },

    // Composants complexes (PageLayout, VirtualList, etc.)
    complex: {
      maxRenderTime: 200,
      maxDomNodes: 500,
      maxComponentCount: 50,
      maxEventHandlers: 40,
    },

    // Pages complètes
    pages: {
      maxRenderTime: 300,
      maxDomNodes: 800,
      maxComponentCount: 100,
      maxEventHandlers: 60,
    },

    // Tests d'intégration
    integration: {
      maxRenderTime: 400,
      maxDomNodes: 1000,
      maxComponentCount: 120,
      maxEventHandlers: 80,
    },
  },

  // Configuration des benchmarks
  benchmarks: {
    iterations: {
      quick: 3,
      standard: 5,
      thorough: 10,
    },

    timeouts: {
      render: 1000, // 1s
      interaction: 500, // 500ms
      benchmark: 5000, // 5s
    },
  },

  // Configuration des tests par composant
  componentConfigs: {
    KpiCard: {
      threshold: 'simple',
      benchmarkIterations: 10,
    },
    StatusPill: {
      threshold: 'simple',
      benchmarkIterations: 10,
    },
    EmptyState: {
      threshold: 'simple',
      benchmarkIterations: 10,
    },
    DataTable: {
      threshold: 'medium',
      benchmarkIterations: 5,
      dataSizes: [10, 50, 100, 500],
    },
    Toolbar: {
      threshold: 'medium',
      benchmarkIterations: 5,
    },
    PageLayout: {
      threshold: 'complex',
      benchmarkIterations: 3,
    },
    VirtualList: {
      threshold: 'complex',
      benchmarkIterations: 3,
      dataSizes: [1000, 10000, 100000],
    },
    Modal: {
      threshold: 'medium',
      benchmarkIterations: 5,
    },
    Select: {
      threshold: 'medium',
      benchmarkIterations: 5,
      optionSizes: [10, 50, 100],
    },
  },

  // Configuration des tests par page
  pageConfigs: {
    Dashboard: {
      threshold: 'pages',
      benchmarkIterations: 3,
      dataSizes: [50, 100, 500],
    },
    Clients: {
      threshold: 'pages',
      benchmarkIterations: 3,
      dataSizes: [25, 50, 100, 1000],
    },
    Invoices: {
      threshold: 'pages',
      benchmarkIterations: 3,
      dataSizes: [50, 100, 500],
    },
    Deliveries: {
      threshold: 'pages',
      benchmarkIterations: 3,
      dataSizes: [30, 50, 100],
    },
    Settings: {
      threshold: 'pages',
      benchmarkIterations: 3,
    },
  },

  // Configuration des tests d'intégration
  integrationConfigs: {
    'PageLayout-DataTable': {
      threshold: 'integration',
      benchmarkIterations: 3,
      dataSizes: [50, 100, 200],
    },
    'Search-Interaction': {
      threshold: 'integration',
      maxRenderTime: 100,
      benchmarkIterations: 5,
    },
    'Sort-Interaction': {
      threshold: 'integration',
      maxRenderTime: 150,
      benchmarkIterations: 5,
    },
    'Pagination-Interaction': {
      threshold: 'integration',
      maxRenderTime: 200,
      benchmarkIterations: 5,
    },
    'Modal-Interaction': {
      threshold: 'integration',
      maxRenderTime: 100,
      benchmarkIterations: 5,
    },
    'VirtualList-Scroll': {
      threshold: 'integration',
      maxRenderTime: 50,
      benchmarkIterations: 5,
      dataSizes: [10000, 50000, 100000],
    },
  },

  // Configuration des alertes
  alerts: {
    // Seuils d'alerte (plus stricts que les seuils de test)
    warning: {
      renderTimeMultiplier: 0.8, // 80% du seuil max
      memoryUsageMultiplier: 0.8,
      domNodesMultiplier: 0.8,
    },

    // Seuils d'erreur critique
    critical: {
      renderTimeMultiplier: 1.2, // 120% du seuil max
      memoryUsageMultiplier: 1.2,
      domNodesMultiplier: 1.2,
    },
  },

  // Configuration des rapports
  reporting: {
    // Formats de sortie
    formats: ['console', 'json', 'html'],

    // Niveau de détail
    verbosity: 'normal', // 'minimal', 'normal', 'verbose'

    // Fichiers de sortie
    outputDir: '__tests__/performance/reports',

    // Historique des performances
    history: {
      enabled: true,
      maxEntries: 50,
      file: '__tests__/performance/performance-history.json',
    },
  },

  // Configuration CI/CD
  ci: {
    // Exécuter les tests de performance en CI
    enabled: true,

    // Seuils plus stricts en CI
    strictMode: true,

    // Arrêter les tests en cas d'échec
    failOnThreshold: true,

    // Notifications
    notifications: {
      slack: false,
      email: false,
      webhook: false,
    },
  },
};
