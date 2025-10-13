'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../../components/PageLayout';
import DataTable from '../../components/DataTable';
import { Pagination, MetricsGrid } from '../../components';
import { usePageOptimization } from '../../hooks/usePageOptimization';

interface StripeTransaction {
  id: string;
  stripe_transaction_id: string;
  stripe_customer_id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'failed' | 'pending';
  description: string;
  payment_method: string;
  created_at: string;
  updated_at: string;
}

interface TransactionMetrics {
  total_transactions: number;
  total_amount: number;
  successful_transactions: number;
  failed_transactions: number;
  success_rate: number;
}

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState<StripeTransaction[]>([]);
  const [metrics, setMetrics] = useState<TransactionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    limit: 20,
    offset: 0,
    total: 0,
    has_more: false
  });

  // Hook d'optimisation de page
  const {
    isLoading: pageLoading,
    error: pageError,
    hasError,
    retry,
    trackUserAction,
    trackPageView,
  } = usePageOptimization({
    pageName: 'stripe-transactions',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
  });

  // Charger les transactions
  const loadTransactions = async (offset = 0) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        limit: pagination.limit.toString(),
        offset: offset.toString()
      });

      const response = await fetch(`/api/stripe/transactions?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur chargement transactions');
      }

      setTransactions(data.transactions);
      setMetrics(data.metrics);
      setPagination(data.pagination);
      setError(null);

    } catch (err) {
      console.error('❌ Erreur chargement transactions:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  // Métriques pour l'affichage
  const displayMetrics = useMemo(() => {
    if (!metrics) return [];

    return [
      {
        title: 'Total Transactions',
        value: metrics.total_transactions.toLocaleString(),
        change: { value: 0, type: 'neutral' as const, period: 'toutes' },
        icon: '💳',
        color: 'blue' as const,
        trend: { value: 0, direction: 'stable' as const },
        description: 'Transactions sauvegardées',
      },
      {
        title: 'Montant Total',
        value: `€${(metrics.total_amount / 100).toLocaleString()}`,
        change: { value: 0, type: 'neutral' as const, period: 'toutes' },
        icon: '💰',
        color: 'green' as const,
        trend: { value: 0, direction: 'stable' as const },
        description: 'Montant des transactions réussies',
      },
      {
        title: 'Taux de Succès',
        value: `${metrics.success_rate.toFixed(1)}%`,
        change: { value: 0, type: 'neutral' as const, period: 'toutes' },
        icon: '✅',
        color: (metrics.success_rate > 90 ? 'green' : metrics.success_rate > 70 ? 'orange' : 'red') as 'green' | 'orange' | 'red',
        trend: { value: 0, direction: 'stable' as const },
        description: 'Pourcentage de transactions réussies',
      },
      {
        title: 'Transactions Échouées',
        value: metrics.failed_transactions.toLocaleString(),
        change: { value: 0, type: 'neutral' as const, period: 'toutes' },
        icon: '❌',
        color: 'red' as const,
        trend: { value: 0, direction: 'stable' as const },
        description: 'Transactions en échec',
      },
    ];
  }, [metrics]);

  // Colonnes du tableau
  const columns = useMemo(
    () => [
      {
        key: 'transaction',
        label: 'Transaction',
        width: 'w-1/4',
        sortable: true,
        render: (transaction: StripeTransaction) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {transaction.stripe_transaction_id.slice(-4)}
            </div>
            <div>
              <p className="text-slate-900 dark:text-white font-medium">
                {transaction.stripe_transaction_id}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {transaction.description}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'customer',
        label: 'Client',
        width: 'w-1/6',
        sortable: true,
        render: (transaction: StripeTransaction) => (
          <span className="text-slate-900 dark:text-white font-mono text-sm">
            {transaction.stripe_customer_id.slice(0, 8)}...
          </span>
        ),
      },
      {
        key: 'amount',
        label: 'Montant',
        width: 'w-1/6',
        sortable: true,
        render: (transaction: StripeTransaction) => (
          <span className="text-lg font-semibold text-slate-900 dark:text-white">
            €{(transaction.amount / 100).toFixed(2)}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        width: 'w-1/6',
        sortable: true,
        render: (transaction: StripeTransaction) => {
          const statusConfig = {
            succeeded: {
              color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
              icon: '✅',
            },
            failed: {
              color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
              icon: '❌',
            },
            pending: {
              color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
              icon: '⏳',
            },
          };
          const config = statusConfig[transaction.status] || statusConfig.pending;

          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
            >
              {config.icon} {transaction.status}
            </span>
          );
        },
      },
      {
        key: 'payment_method',
        label: 'Méthode',
        width: 'w-1/6',
        sortable: true,
        render: (transaction: StripeTransaction) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {transaction.payment_method}
          </span>
        ),
      },
      {
        key: 'created_at',
        label: 'Date',
        width: 'w-1/6',
        sortable: true,
        render: (transaction: StripeTransaction) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {new Date(transaction.created_at).toLocaleDateString('fr-FR')}
          </span>
        ),
      },
    ],
    []
  );

  // Gestion des erreurs
  if (hasError || error) {
    return (
      <PageLayout
        title="Transactions Stripe"
        description="Transactions sauvegardées depuis votre compte Stripe"
        stats={[]}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Erreur de chargement
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {pageError?.message || error || 'Une erreur est survenue'}
            </p>
            <button
              onClick={() => {
                retry();
                loadTransactions();
                trackUserAction('retry_page', { page: 'stripe-transactions' });
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Transactions Stripe"
      description="Transactions sauvegardées depuis votre compte Stripe"
      stats={displayMetrics}
    >
      <div className="space-y-4">
        <DataTable
          data={transactions}
          columns={columns}
          loading={loading || pageLoading}
          emptyState={{
            icon: '💳',
            title: 'Aucune transaction',
            description: 'Les transactions Stripe apparaîtront ici après configuration du webhook',
            action: { 
              label: 'Actualiser', 
              onClick: () => loadTransactions() 
            },
          }}
        />

        <Pagination
          currentPage={Math.floor(pagination.offset / pagination.limit) + 1}
          totalPages={Math.ceil(pagination.total / pagination.limit)}
          totalItems={pagination.total}
          pageSize={pagination.limit}
          onPageChange={(page) => {
            const newOffset = (page - 1) * pagination.limit;
            loadTransactions(newOffset);
            trackUserAction('change_page', { page, pageName: 'stripe-transactions' });
          }}
          onPageSizeChange={(pageSize) => {
            setPagination(prev => ({ ...prev, limit: pageSize }));
            loadTransactions(0);
            trackUserAction('change_page_size', { pageSize, page: 'stripe-transactions' });
          }}
        />
      </div>
    </PageLayout>
  );
};

export default TransactionsPage;
