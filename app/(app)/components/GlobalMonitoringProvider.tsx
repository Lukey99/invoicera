import React, { memo, useEffect, useState, ReactNode } from 'react';
import { useGlobalMonitoring } from '../lib/monitoring/global';
import { useAnalytics } from '../lib/monitoring/analytics';
import { usePerformanceMonitoring } from '../lib/monitoring/performance';
import { useErrorTracking } from '../lib/monitoring/errorTracking';

interface GlobalMonitoringProviderProps {
  children: ReactNode;
  enableDevTools?: boolean;
  enableMonitoring?: boolean;
}

const GlobalMonitoringProvider = memo<GlobalMonitoringProviderProps>(
  ({
    children,
    enableDevTools = process.env.NODE_ENV === 'development',
    enableMonitoring = true,
  }) => {
    const { initialize, shutdown, getGlobalStats } = useGlobalMonitoring();
    const { trackPageView, trackUserAction } = useAnalytics();
    const { recordUserAction } = usePerformanceMonitoring();
    const { track } = useErrorTracking();
    const [stats, setStats] = useState<any>(null);

    // Initialiser le monitoring
    useEffect(() => {
      if (!enableMonitoring) return;

      initialize();

      // Tracking de la page initiale
      trackPageView('dashboard', {
        component: 'GlobalMonitoringProvider',
        timestamp: Date.now(),
      });

      // Mise à jour des statistiques toutes les 30 secondes
      const interval = setInterval(() => {
        setStats(getGlobalStats());
      }, 30000);

      return () => {
        clearInterval(interval);
        shutdown();
      };
    }, [initialize, shutdown, trackPageView, getGlobalStats, enableMonitoring]);

    // Tracking des actions utilisateur
    useEffect(() => {
      if (!enableMonitoring) return;

      const handleClick = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        const action =
          target.getAttribute('data-action') ||
          target.getAttribute('data-testid') ||
          target.tagName.toLowerCase();

        trackUserAction('click', {
          element: action,
          className: target.className,
          id: target.id,
        });

        recordUserAction('click', undefined, {
          element: action,
          className: target.className,
          id: target.id,
        });
      };

      const handleKeyPress = (event: KeyboardEvent) => {
        trackUserAction('keypress', {
          key: event.key,
          code: event.code,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        });

        recordUserAction('keypress', undefined, {
          key: event.key,
          code: event.code,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        });
      };

      document.addEventListener('click', handleClick);
      document.addEventListener('keypress', handleKeyPress);

      return () => {
        document.removeEventListener('click', handleClick);
        document.removeEventListener('keypress', handleKeyPress);
      };
    }, [trackUserAction, recordUserAction, enableMonitoring]);

    // Tracking des erreurs globales
    useEffect(() => {
      if (!enableMonitoring) return;

      const handleError = (event: ErrorEvent) => {
        track(new Error(event.message), 'global', {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          type: 'javascript_error',
        });
      };

      const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
        track(new Error(event.reason), 'global', {
          type: 'unhandled_rejection',
        });
      };

      window.addEventListener('error', handleError);
      window.addEventListener('unhandledrejection', handleUnhandledRejection);

      return () => {
        window.removeEventListener('error', handleError);
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      };
    }, [track, enableMonitoring]);

    return (
      <>
        {children}
        {enableDevTools && stats && (
          <div className="fixed bottom-4 left-4 z-50">
            <div className="bg-slate-900 text-white text-xs p-2 rounded-lg shadow-lg">
              <div className="font-semibold mb-1">Monitoring</div>
              <div>Events: {stats.analytics.events}</div>
              <div>Metrics: {stats.analytics.metrics}</div>
              <div>Renders: {stats.performance.renderCount}</div>
              <div>Errors: {stats.errors.totalErrors}</div>
            </div>
          </div>
        )}
      </>
    );
  }
);

GlobalMonitoringProvider.displayName = 'GlobalMonitoringProvider';

export default GlobalMonitoringProvider;
