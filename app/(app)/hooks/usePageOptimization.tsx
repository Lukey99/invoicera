import { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import { useAnalytics } from '../lib/monitoring/analytics';
import { usePerformanceMonitoring } from '../lib/monitoring/performance';
import { useErrorTracking } from '../lib/monitoring/errorTracking';
import { usePerformanceMeasurement } from './useGlobalPerformance';
import { useLoadingStates } from './useLoadingStates';
import { useErrorHandler } from './useErrorHandler';

interface PageOptimizationOptions {
  pageName: string;
  enableAnalytics?: boolean;
  enablePerformanceTracking?: boolean;
  enableErrorTracking?: boolean;
  enableGlobalMonitoring?: boolean;
  loadingDelay?: number;
  preloadResources?: string[];
}

interface PageOptimizationReturn {
  // États de chargement
  isLoading: boolean;
  isInitialLoad: boolean;
  loadingProgress: number;

  // États d'erreur
  error: Error | null;
  hasError: boolean;

  // Métriques de performance
  pageLoadTime: number;
  renderCount: number;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: Error | null) => void;
  retry: () => void;
  trackUserAction: (action: string, properties?: Record<string, any>) => void;
  trackPageView: (properties?: Record<string, any>) => void;

  // Monitoring
  performanceMetrics: {
    loadTime: number;
    renderTime: number;
    memoryUsage: number;
    errorCount: number;
  };
}

export const usePageOptimization = (options: PageOptimizationOptions): PageOptimizationReturn => {
  const {
    pageName,
    enableAnalytics = true,
    enablePerformanceTracking = true,
    enableErrorTracking = true,
    enableGlobalMonitoring = true,
    loadingDelay = 1000,
    preloadResources = [],
  } = options;

  // Hooks de monitoring (avec gestion d'erreur)
  let analyticsTrackPageView: any, analyticsTrackUserAction: any;
  let recordUserAction: any, recordError: any;
  let errorTrack: any;
  let measure: any, getStats: any;
  let handleError: any;

  try {
    const analytics = useAnalytics();
    analyticsTrackPageView = analytics.trackPageView;
    analyticsTrackUserAction = analytics.trackUserAction;
  } catch (e) {
    console.warn('Analytics hook not available');
  }

  try {
    const performance = usePerformanceMonitoring();
    recordUserAction = performance.recordUserAction;
    recordError = performance.recordError;
  } catch (e) {
    console.warn('Performance monitoring hook not available');
  }

  try {
    const errorTracking = useErrorTracking();
    errorTrack = errorTracking.track;
  } catch (e) {
    console.warn('Error tracking hook not available');
  }

  try {
    const performanceMeasurement = usePerformanceMeasurement();
    measure = performanceMeasurement.measure;
    getStats = performanceMeasurement.getStats;
  } catch (e) {
    console.warn('Performance measurement hook not available');
  }

  try {
    const errorHandler = useErrorHandler();
    handleError = errorHandler.handleError;
  } catch (e) {
    console.warn('Error handler hook not available');
  }

  // États de chargement et d'erreur locaux
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // États locaux
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [pageLoadTime, setPageLoadTime] = useState(0);

  // Mesure des performances de chargement
  const measurePageLoad = useCallback(async () => {
    const startTime = performance.now();

    try {
      // Simulation du chargement avec progression
      const progressInterval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 20;
        });
      }, 100);

      // Préchargement des ressources si spécifiées (sans appels API)
      if (preloadResources.length > 0) {
        // Simuler le préchargement sans faire d'appels réels
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Délai de chargement minimum pour l'UX
      await new Promise(resolve => setTimeout(resolve, Math.min(loadingDelay, 1000)));

      const endTime = performance.now();
      const loadTime = endTime - startTime;

      setPageLoadTime(loadTime);
      setLoadingProgress(100);

      // Enregistrement des métriques (seulement si les hooks sont disponibles)
      if (enablePerformanceTracking && recordUserAction) {
        recordUserAction('pageLoad', loadTime, { page: pageName });
      }

      if (enableGlobalMonitoring && measure) {
        measure('pageLoad', () => loadTime);
      }
    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error('Page load failed');
      setError(errorObj);
      if (handleError) {
        handleError(errorObj, `pageLoad_${pageName}`);
      }
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  }, [
    pageName,
    preloadResources,
    loadingDelay,
    enablePerformanceTracking,
    enableGlobalMonitoring,
  ]);

  // Fonction de retry
  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setLoadingProgress(0);
    measurePageLoad();
  }, [measurePageLoad]);

  // Initialisation de la page
  useEffect(() => {
    setLoading(true);
    setLoadingProgress(0);
    setError(null);
    measurePageLoad();
  }, [pageName]); // Seulement quand la page change

  // Tracking de la vue de page
  useEffect(() => {
    if (!loading && !error) {
      if (enableAnalytics) {
        analyticsTrackPageView(pageName, {
          page: pageName,
          timestamp: Date.now(),
          loadTime: pageLoadTime,
          isInitialLoad,
        });
      }
    }
  }, [
    loading,
    error,
    pageName,
    pageLoadTime,
    isInitialLoad,
    enableAnalytics,
    analyticsTrackPageView,
  ]);

  // Tracking des rendus (utilise useRef pour éviter les re-renders)
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;

  // Actions optimisées
  const trackUserAction = useCallback(
    (action: string, properties?: Record<string, any>) => {
      if (enableAnalytics && analyticsTrackUserAction) {
        try {
          analyticsTrackUserAction(action, {
            page: pageName,
            ...properties,
            timestamp: Date.now(),
          });
        } catch (e) {
          console.warn('Error tracking user action:', e);
        }
      }

      if (enablePerformanceTracking && recordUserAction) {
        try {
          recordUserAction(action, undefined, {
            page: pageName,
            ...properties,
          });
        } catch (e) {
          console.warn('Error recording user action:', e);
        }
      }
    },
    [
      pageName,
      enableAnalytics,
      enablePerformanceTracking,
      analyticsTrackUserAction,
      recordUserAction,
    ]
  );

  const trackPageView = useCallback(
    (properties?: Record<string, any>) => {
      if (enableAnalytics && analyticsTrackPageView) {
        try {
          analyticsTrackPageView(pageName, {
            page: pageName,
            timestamp: Date.now(),
            loadTime: pageLoadTime,
            ...properties,
          });
        } catch (e) {
          console.warn('Error tracking page view:', e);
        }
      }
    },
    [pageName, pageLoadTime, enableAnalytics, analyticsTrackPageView]
  );

  // Métriques de performance calculées
  const performanceMetrics = useMemo(() => {
    let stats = { pageLoad: { average: 0, min: 0, max: 0, count: 0 } };
    
    if (getStats) {
      try {
        stats = getStats();
      } catch (e) {
        console.warn('Error getting performance stats:', e);
      }
    }
    
    const pageLoadStats = stats.pageLoad || { average: 0, min: 0, max: 0, count: 0 };
    return {
      loadTime: pageLoadTime,
      renderTime: pageLoadStats.average || 0,
      memoryUsage: 0, // Pas disponible dans ce hook
      errorCount: 0, // Pas disponible dans ce hook
    };
  }, [pageLoadTime, getStats]);

  return {
    // États de chargement
    isLoading: loading,
    isInitialLoad,
    loadingProgress,

    // États d'erreur
    error,
    hasError: !!error,

    // Métriques de performance
    pageLoadTime,
    renderCount: renderCountRef.current,

    // Actions
    setLoading,
    setError,
    retry,
    trackUserAction,
    trackPageView,

    // Monitoring
    performanceMetrics,
  };
};

// Hook pour les composants de page optimisés
export const useOptimizedPage = (pageName: string, options?: Partial<PageOptimizationOptions>) => {
  return usePageOptimization({
    pageName,
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    enableGlobalMonitoring: true,
    loadingDelay: 800,
    ...options,
  });
};

// Composant de page optimisé
export const OptimizedPage = memo<{
  pageName: string;
  children: React.ReactNode;
  options?: Partial<PageOptimizationOptions>;
  className?: string;
}>(({ pageName, children, options, className = '' }) => {
  const { isLoading, error, hasError, retry, performanceMetrics } = useOptimizedPage(
    pageName,
    options
  );

  if (hasError) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${className}`}>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Erreur de chargement</h2>
          <p className="text-gray-600 mb-4">{error?.message || 'Une erreur est survenue'}</p>
          <button
            onClick={retry}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de {pageName}...</p>
        </div>
      </div>
    );
  }

  return <div className={className}>{children}</div>;
});

OptimizedPage.displayName = 'OptimizedPage';

export default usePageOptimization;
