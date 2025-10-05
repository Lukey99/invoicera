'use client';
import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import PageLayout from '../components/PageLayout';
import RevenueChart from '../components/RevenueChart';
import QuickActionsSections from '../components/QuickActionsSections';
import MetricsGrid from '../components/dashboard/MetricsGrid';
import InvoiceSection from '../components/dashboard/InvoiceSection';
import { useInvoices } from '../hooks/useInvoices';
import { useClients } from '../hooks/useClients';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import GlobalMonitoringProvider from '../components/GlobalMonitoringProvider';
import { useAnalytics } from '../lib/monitoring/analytics';
import { usePerformanceMonitoring } from '../lib/monitoring/performance';
import { useErrorTracking } from '../lib/monitoring/errorTracking';
import type { ChartRevenueData } from '../types';

const LoadingSpinner = memo(() => (
  <div className="flex items-center justify-center h-96">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
      <p className="text-slate-600 dark:text-slate-400">Chargement du dashboard...</p>
    </div>
  </div>
));

LoadingSpinner.displayName = 'LoadingSpinner';

const DashboardPage = memo(() => {
  const [loading, setLoading] = useState(true);

  // Hooks pour les données Supabase
  const {
    invoices,
    loading: invoicesLoading,
    getLargestPendingInvoices,
    getInvoicesDueSoon,
    getRecentlyPaidInvoices,
  } = useInvoices();

  const { clients, loading: clientsLoading } = useClients();

  // Hook personnalisé pour les métriques
  const { metrics } = useDashboardMetrics({
    invoices,
    clients,
  });

  // Hooks de monitoring
  const { trackPageView, trackUserAction } = useAnalytics();
  const { recordUserAction, recordError } = usePerformanceMonitoring();
  const { track } = useErrorTracking();

  // Données de revenus pour le graphique (données de démonstration)
  const revenueData = useMemo((): ChartRevenueData[] => {
    return []; // Utilise les données de démonstration du composant
  }, []);

  // Gestion du chargement
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Tracking de la page
  useEffect(() => {
    trackPageView('dashboard', {
      component: 'DashboardPage',
      timestamp: Date.now(),
    });
  }, [trackPageView]);

  const isLoading = loading || invoicesLoading || clientsLoading;

  if (isLoading) {
    return (
      <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
        <LoadingSpinner />
      </PageLayout>
    );
  }

  return (
    <GlobalMonitoringProvider enableDevTools={process.env.NODE_ENV === 'development'}>
      <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
        {/* Métriques principales */}
        <MetricsGrid metrics={metrics} />

        {/* Section principale avec graphique et actions */}
        <section className="mb-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Graphique de revenus */}
            <div className="xl:col-span-2">
              <RevenueChart data={revenueData} className="w-full" />
            </div>

            {/* Nouvelles sections d'actions rapides */}
            <div className="xl:col-span-1 flex flex-col">
              <QuickActionsSections className="h-full" />
            </div>
          </div>
        </section>

        {/* Section des factures importantes */}
        <InvoiceSection
          invoices={invoices || []}
          getLargestPendingInvoices={getLargestPendingInvoices}
          getInvoicesDueSoon={getInvoicesDueSoon}
        />
      </PageLayout>
    </GlobalMonitoringProvider>
  );
});

DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
