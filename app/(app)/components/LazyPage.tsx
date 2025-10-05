import React, { memo, Suspense, lazy, ComponentType } from 'react';
import LoadingSpinner from './LoadingSpinner';
import ErrorBoundary from './ErrorBoundary';

interface LazyPageProps {
  component: () => Promise<{ default: ComponentType<any> }>;
  fallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  className?: string;
}

const LazyPage = memo<LazyPageProps>(({ component, fallback, errorFallback, className = '' }) => {
  const LazyComponent = lazy(component);

  const defaultFallback = (
    <div className={`min-h-screen flex items-center justify-center ${className}`}>
      <LoadingSpinner size="lg" text="Chargement de la page..." />
    </div>
  );

  const defaultErrorFallback = (
    <div className={`min-h-screen flex items-center justify-center ${className}`}>
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
          <svg
            className="w-8 h-8 text-red-600 dark:text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
          Erreur de chargement
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          Impossible de charger cette page. Veuillez réessayer.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Recharger
        </button>
      </div>
    </div>
  );

  return (
    <ErrorBoundary fallback={errorFallback || defaultErrorFallback}>
      <Suspense fallback={fallback || defaultFallback}>
        <LazyComponent />
      </Suspense>
    </ErrorBoundary>
  );
});

LazyPage.displayName = 'LazyPage';

export default LazyPage;
