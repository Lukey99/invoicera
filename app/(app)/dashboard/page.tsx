'use client';
import { useState, useEffect, useMemo, memo } from 'react';
import PageLayout from '../components/PageLayout';
import RevenueChart from '../components/RevenueChart';
import QuickActionsSections from '../components/QuickActionsSections';
import MetricsGrid from '../components/dashboard/MetricsGrid';
import InvoiceSection from '../components/dashboard/InvoiceSection';
import MetricsNotification from '../components/MetricsNotification';
import PaymentsList from '../components/PaymentsList';
import PaymentNotifications from '../components/PaymentNotifications';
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

  // État pour les nouveaux paiements (animation)
  const [newPaymentsCount, setNewPaymentsCount] = useState(0);
  const [showNewPaymentNotification, setShowNewPaymentNotification] = useState(false);

  // Hooks de monitoring
  const { trackPageView, trackUserAction } = useAnalytics();
  const { recordUserAction, recordError } = usePerformanceMonitoring();
  const { track } = useErrorTracking();

  // Données de revenus pour le graphique basées sur les factures Supabase
  const revenueData = useMemo((): ChartRevenueData[] => {
    if (!invoices || invoices.length === 0) {
      return []; // Pas de données, le composant utilisera les données de démonstration
    }

    // Convertir les factures en données de graphique
    const paidInvoices = invoices.filter(invoice => invoice.status === 'paid');
    
    if (paidInvoices.length === 0) {
      return []; // Aucune facture payée, utiliser les données de démonstration
    }

    const chartData = paidInvoices
      .filter(invoice => invoice.paid_at !== null) // Seulement les factures avec paid_at
      .map(invoice => ({
        date: invoice.paid_at!, // Toujours paid_at, pas de fallback (non-null assertion car filtré)
        amount: invoice.total / 100, // Convertir de centimes en euros
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()); // Trier par date
    
    console.log('🎯 Dashboard: Utilisation des factures Supabase:', chartData.length);
    return chartData;
  }, [invoices]);

  // Gestion du chargement
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Détecter les nouvelles factures pour l'animation
  useEffect(() => {
    if (invoices && invoices.length > 0) {
      const currentCount = invoices.length;
      
      // Si c'est le premier chargement, on initialise sans notification
      if (newPaymentsCount === 0) {
        setNewPaymentsCount(currentCount);
        return;
      }
      
      // Si on a plus de factures qu'avant, c'est qu'il y en a de nouvelles
      if (currentCount > newPaymentsCount) {
        const newCount = currentCount - newPaymentsCount;
        setNewPaymentsCount(currentCount);
        
        if (newCount > 0) {
          console.log(`🎉 ${newCount} nouvelle${newCount > 1 ? 's' : ''} facture${newCount > 1 ? 's' : ''} détectée${newCount > 1 ? 's' : ''} !`);
          setShowNewPaymentNotification(true);
        }
      }
    }
  }, [invoices, newPaymentsCount]);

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
      <PageLayout title="Dashboard">
        <LoadingSpinner />
      </PageLayout>
    );
  }

  return (
    <GlobalMonitoringProvider enableDevTools={process.env.NODE_ENV === 'development'}>
      <PageLayout title="Dashboard">
        {/* Notification des nouvelles factures */}
        <MetricsNotification
          newPaymentsCount={newPaymentsCount}
          showNotification={showNewPaymentNotification}
          onClose={() => setShowNewPaymentNotification(false)}
        />
        
        {/* Métriques principales */}
        <div className="mb-6">
          <MetricsGrid 
            metrics={metrics} 
          />
        </div>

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

        {/* Section des paiements et notifications */}
        <section className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Liste des paiements */}
            <PaymentsList 
              showRecentOnly={true}
              limit={5}
            />
            
            {/* Notifications de paiement en temps réel */}
            <PaymentNotifications 
              maxNotifications={3}
              autoHideDelay={8000}
            />
          </div>
        </section>
      </PageLayout>
    </GlobalMonitoringProvider>
  );
});

DashboardPage.displayName = 'DashboardPage';

export default DashboardPage;
