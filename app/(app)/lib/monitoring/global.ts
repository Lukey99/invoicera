// Système de monitoring global intégré
import { analytics } from './analytics';
import { performanceMonitor } from './performance';
import { errorTracker } from './errorTracking';

// Configuration globale du monitoring
export interface GlobalMonitoringConfig {
  enableAnalytics: boolean;
  enablePerformance: boolean;
  enableErrorTracking: boolean;
  enableMemoryTracking: boolean;
  enableRenderTracking: boolean;
  sampleRate: number;
  debugMode: boolean;
}

// Configuration par défaut
export const defaultGlobalMonitoringConfig: GlobalMonitoringConfig = {
  enableAnalytics: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production',
  enablePerformance: process.env.NODE_ENV === 'development',
  enableErrorTracking: true,
  enableMemoryTracking: process.env.NODE_ENV === 'development',
  enableRenderTracking: process.env.NODE_ENV === 'development',
  sampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
  debugMode: process.env.NODE_ENV === 'development',
};

// Classe principale de monitoring global
class GlobalMonitoring {
  private config: GlobalMonitoringConfig;
  private isInitialized: boolean = false;

  constructor(config: Partial<GlobalMonitoringConfig> = {}) {
    this.config = { ...defaultGlobalMonitoringConfig, ...config };
  }

  // Initialiser le monitoring
  initialize(): void {
    if (this.isInitialized) return;

    // Démarrer le monitoring des performances
    if (this.config.enablePerformance) {
      performanceMonitor.start();
    }

    // Configuration du tracking d'erreurs
    if (this.config.enableErrorTracking) {
      this.setupGlobalErrorHandling();
    }

    // Configuration de l'analytics
    if (this.config.enableAnalytics) {
      this.setupAnalytics();
    }

    this.isInitialized = true;
    console.log('[GlobalMonitoring] Initialized with config:', this.config);
  }

  // Arrêter le monitoring
  shutdown(): void {
    if (this.config.enablePerformance) {
      performanceMonitor.stop();
    }

    this.isInitialized = false;
    console.log('[GlobalMonitoring] Shutdown');
  }

  // Configuration du monitoring
  updateConfig(newConfig: Partial<GlobalMonitoringConfig>): void {
    this.config = { ...this.config, ...newConfig };

    if (this.isInitialized) {
      this.shutdown();
      this.initialize();
    }
  }

  // Configuration du tracking d'erreurs global
  private setupGlobalErrorHandling(): void {
    // Erreurs JavaScript
    window.addEventListener('error', event => {
      errorTracker.track(new Error(event.message), 'global', {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    // Promesses rejetées
    window.addEventListener('unhandledrejection', event => {
      errorTracker.track(new Error(event.reason), 'global', {
        type: 'unhandledrejection',
      });
    });

    // Erreurs de ressources
    window.addEventListener(
      'error',
      event => {
        if (event.target !== window) {
          errorTracker.trackCustom(
            `Resource error: ${(event.target as any).src || (event.target as any).href}`,
            'resource',
            {
              tagName: (event.target as any).tagName,
              type: event.type,
            }
          );
        }
      },
      true
    );
  }

  // Configuration de l'analytics
  private setupAnalytics(): void {
    // Tracking des pages
    const trackPageView = () => {
      analytics.trackPageView(window.location.pathname, {
        referrer: document.referrer,
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
      });
    };

    // Page initiale
    trackPageView();

    // Changements de route (pour SPA)
    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      const currentUrl = window.location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        trackPageView();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // Obtenir toutes les données
  exportAllData(): {
    analytics: ReturnType<typeof analytics.exportData>;
    performance: ReturnType<typeof performanceMonitor.exportData>;
    errors: ReturnType<typeof errorTracker.exportData>;
  } {
    return {
      analytics: analytics.exportData(),
      performance: performanceMonitor.exportData(),
      errors: errorTracker.exportData(),
    };
  }

  // Obtenir les statistiques globales
  getGlobalStats(): {
    analytics: { events: number; metrics: number };
    performance: ReturnType<typeof performanceMonitor.getStats>;
    errors: ReturnType<typeof errorTracker.getStats>;
  } {
    return {
      analytics: {
        events: analytics.getEvents().length,
        metrics: analytics.getMetrics().length,
      },
      performance: performanceMonitor.getStats(),
      errors: errorTracker.getStats(),
    };
  }

  // Nettoyer toutes les données
  cleanup(): void {
    analytics.cleanup();
    errorTracker.clear();
    console.log('[GlobalMonitoring] All data cleaned up');
  }
}

// Instance globale
export const globalMonitoring = new GlobalMonitoring();

// Hook React pour utiliser le monitoring global
export const useGlobalMonitoring = () => {
  return {
    initialize: globalMonitoring.initialize.bind(globalMonitoring),
    shutdown: globalMonitoring.shutdown.bind(globalMonitoring),
    updateConfig: globalMonitoring.updateConfig.bind(globalMonitoring),
    exportAllData: globalMonitoring.exportAllData.bind(globalMonitoring),
    getGlobalStats: globalMonitoring.getGlobalStats.bind(globalMonitoring),
    cleanup: globalMonitoring.cleanup.bind(globalMonitoring),
  };
};
