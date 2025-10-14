'use client';
import { useState, useEffect, useMemo, useCallback, useRef, memo } from 'react';
import PageLayout from '../components/PageLayout';
import RevenueChart from '../components/RevenueChart';
import QuickActionsSections from '../components/QuickActionsSections';
import MetricsGrid from '../components/dashboard/MetricsGrid';
import InvoiceSection from '../components/dashboard/InvoiceSection';
import { useStripeInvoices } from '../hooks/useStripeInvoices';
import { useClients } from '../hooks/useClients';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import GlobalMonitoringProvider from '../components/GlobalMonitoringProvider';
import { useSmartPayments } from '../hooks/useSmartPayments';
import type { Metric } from '../types';
import { useStripeInvoicesMetrics } from '../hooks/useStripeInvoicesMetrics';
import { useAnalytics } from '../lib/monitoring/analytics';
import { usePerformanceMonitoring } from '../lib/monitoring/performance';
import { useErrorTracking } from '../lib/monitoring/errorTracking';
import { useServerSentEvents } from '../hooks/useServerSentEvents';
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
  const [loading, setLoading] = useState(false);

  // Hooks pour les données Stripe
  const {
    invoices,
    loading: invoicesLoading,
    refetch: refetchInvoices,
  } = useStripeInvoices();

  // Fonctions de filtrage des factures (reprises de useInvoices)
  const getLargestPendingInvoices = useCallback(
    (limit: number = 5) => {
      return (invoices || [])
        .filter(invoice => invoice.status === 'open')
        .sort((a, b) => b.total - a.total)
        .slice(0, limit);
    },
    [invoices]
  );

  const getInvoicesDueSoon = useCallback(
    (limit: number = 5) => {
      const twentyDaysAgo = new Date();
      twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

      return (invoices || [])
        .filter(invoice => {
          if (invoice.status !== 'open' || !invoice.created_at) return false;
          return new Date(invoice.created_at) < twentyDaysAgo;
        })
        .sort((a, b) => {
          if (!a.created_at || !b.created_at) return 0;
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        })
        .slice(0, limit);
    },
    [invoices]
  );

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

  // Connexion au système Smart Real-time (Stripe)
  const {
    data: smartPayments,
    loading: smartLoading,
    error: smartError,
    metrics: smartMetrics,
  } = useSmartPayments({ enableRealtime: true, enablePolling: true, enableCache: true });

  // Métriques invoices Stripe (30 jours): produits vendus, factures payées
  const { productsSold, paidInvoices } = useStripeInvoicesMetrics(30);

  // Abonnement SSE pour mettre à jour les factures en temps réel
  const sse = useServerSentEvents({ url: '/api/stripe/sse', events: ['payment_update'], autoConnect: true });
  const sseDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  // Refetch des factures sur événement SSE
  useEffect(() => {
    if (sse.lastMessage?.type === 'payment_update') {
      // Éviter les refetch en double pour le même message
      const messageId = sse.lastMessage?.data?.id || sse.lastMessage?.timestamp;
      if (messageId && messageId === lastMessageIdRef.current) {
        return;
      }
      
      lastMessageIdRef.current = messageId;
      
      if (sseDebounceRef.current) clearTimeout(sseDebounceRef.current);
      sseDebounceRef.current = setTimeout(() => {
        refetchInvoices();
      }, 500); // Debounce de 500ms pour éviter les rafales
    }
    return () => {
      if (sseDebounceRef.current) {
        clearTimeout(sseDebounceRef.current);
        sseDebounceRef.current = null;
      }
    };
  }, [sse.lastMessage, refetchInvoices]);


  // Données de revenus pour le graphique (agrégées depuis les paiements Stripe)
  const revenueData = useMemo((): ChartRevenueData[] => {
    if (!smartPayments || smartPayments.length === 0) return [];

    // Grouper par jour (date locale) les paiements réussis
    const dailyMap = new Map<string, number>();
    smartPayments.forEach(p => {
      if (p.status !== 'succeeded') return;
      const d = new Date(p.created_at);
      const key = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
      const prev = dailyMap.get(key) || 0;
      dailyMap.set(key, prev + p.amount);
    });

    // Transformer en tableau trié par date
    const points = Array.from(dailyMap.entries())
      .map(([dateIso, amount]) => ({ date: dateIso, amount }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return points.map(p => ({ date: p.date, amount: p.amount }));
  }, [smartPayments]);

  // Métriques Stripe temps réel converties au format Metric pour MetricsGrid
  const stripeRealtimeMetrics = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const succeeded = (smartPayments || []).filter(p => p.status === 'succeeded');
    const last30d = succeeded.filter(p => new Date(p.created_at) >= thirtyDaysAgo && new Date(p.created_at) <= now);
    const last30dTotal = last30d.reduce((sum, p) => sum + p.amount, 0) / 100; // euros
    const last30dCount = last30d.length;

    const last30dAll = (smartPayments || []).filter(p => new Date(p.created_at) >= thirtyDaysAgo && new Date(p.created_at) <= now);
    const last30dSuccessRate = last30dAll.length > 0 ? (last30dCount / last30dAll.length) * 100 : 0;

    const annualEuros = (smartMetrics.totalAmount || 0) / 100;

    const formatEUR = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

    const stripeMetrics: Metric[] = [
      {
        title: 'CA annuel (Stripe)',
        value: formatEUR(annualEuros),
        description: '12 derniers mois glissants',
        icon: '💳',
        bgClass: 'bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/20 dark:to-green-800/20',
        borderClass: 'border-emerald-200/50 dark:border-emerald-700/50',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        iconBgClass: 'bg-gradient-to-br from-emerald-500 to-green-600',
        trend: { value: 0, direction: 'up' },
      },
      {
        title: 'Factures sans livraison (30j)',
        value: `${Math.max(0, paidInvoices - 0)}`,
        description: 'Payées non livrées',
        icon: '📦',
        bgClass: 'bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-800/20',
        borderClass: 'border-blue-200/50 dark:border-blue-700/50',
        textClass: 'text-blue-600 dark:text-blue-400',
        iconBgClass: 'bg-gradient-to-br from-blue-500 to-indigo-600',
        trend: { value: 0, direction: 'up' },
      },
      {
        title: 'Produits vendus (30j)',
        value: `${productsSold}`,
        description: 'Quantité (lignes factures)',
        icon: '🧾',
        bgClass: 'bg-gradient-to-br from-yellow-50 to-amber-100 dark:from-yellow-900/20 dark:to-amber-800/20',
        borderClass: 'border-yellow-200/50 dark:border-amber-700/50',
        textClass: 'text-amber-600 dark:text-amber-400',
        iconBgClass: 'bg-gradient-to-br from-yellow-500 to-amber-600',
        trend: { value: 0, direction: 'up' },
      },
      {
        title: 'Taux succès 30j (Stripe)',
        value: `${last30dSuccessRate.toFixed(1)}%`,
        description: `${last30dCount}/${last30dAll.length} paiements`,
        icon: '📈',
        bgClass: 'bg-gradient-to-br from-purple-50 to-pink-100 dark:from-purple-900/20 dark:to-pink-800/20',
        borderClass: 'border-purple-200/50 dark:border-purple-700/50',
        textClass: 'text-purple-600 dark:text-purple-400',
        iconBgClass: 'bg-gradient-to-br from-purple-500 to-pink-600',
        trend: { value: 0, direction: 'up' },
      },
    ];

    return stripeMetrics;
  }, [smartPayments, smartMetrics.totalAmount, productsSold, paidInvoices]);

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

  // Ne pas afficher le spinner lors des refetch, seulement au chargement initial
  const isInitialLoading = loading || (invoicesLoading && invoices.length === 0) || clientsLoading || smartLoading;

  if (isInitialLoading) {
    return (
      <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
        <LoadingSpinner />
      </PageLayout>
    );
  }

  return (
    <GlobalMonitoringProvider enableDevTools={process.env.NODE_ENV === 'development'}>
      <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
        {/* Métriques principales (4 KPI Stripe temps réel) */}
        <MetricsGrid metrics={stripeRealtimeMetrics} />

        {/* Section Stripe (temps réel) supprimée au profit des tuiles principales */}

        {/* Section principale avec graphique et actions */}
        <section className="mb-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Graphique de revenus (mis à jour automatiquement) */}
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
