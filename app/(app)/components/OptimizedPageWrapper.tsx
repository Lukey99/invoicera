import React, { memo, ReactNode } from 'react';
import { usePageOptimization } from '../hooks/usePageOptimization';
import GlobalMonitoringProvider from './GlobalMonitoringProvider';

interface OptimizedPageWrapperProps {
  pageName: string;
  children: ReactNode;
  className?: string;
  enableGlobalMonitoring?: boolean;
  preloadResources?: string[];
  loadingDelay?: number;
}

const OptimizedPageWrapper = memo<OptimizedPageWrapperProps>(
  ({
    pageName,
    children,
    className = '',
    enableGlobalMonitoring = true,
    preloadResources = [],
    loadingDelay = 800,
  }) => {
    const { isLoading, error, hasError, retry, trackUserAction, performanceMetrics } =
      usePageOptimization({
        pageName,
        enableAnalytics: true,
        enablePerformanceTracking: true,
        enableErrorTracking: true,
        enableGlobalMonitoring,
        loadingDelay,
        preloadResources,
      });

    // Gestion des erreurs
    if (hasError) {
      return (
        <div className={`min-h-screen flex items-center justify-center ${className}`}>
          <div className="text-center max-w-md mx-auto p-6">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Erreur de chargement
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {error?.message || 'Une erreur est survenue lors du chargement de la page'}
            </p>
            <button
              onClick={retry}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Réessayer
            </button>
          </div>
        </div>
      );
    }

    // État de chargement
    if (isLoading) {
      return (
        <div className={`min-h-screen flex items-center justify-center ${className}`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Chargement de {pageName}...
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Veuillez patienter pendant que nous préparons votre page
            </p>
          </div>
        </div>
      );
    }

    // Contenu de la page
    const pageContent = <div className={className}>{children}</div>;

    // Wrapper avec monitoring global si activé
    if (enableGlobalMonitoring) {
      return (
        <GlobalMonitoringProvider enableDevTools={process.env.NODE_ENV === 'development'}>
          {pageContent}
        </GlobalMonitoringProvider>
      );
    }

    return pageContent;
  }
);

OptimizedPageWrapper.displayName = 'OptimizedPageWrapper';

export default OptimizedPageWrapper;
