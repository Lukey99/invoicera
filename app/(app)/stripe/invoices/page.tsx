'use client';
import { useState, useMemo, useEffect, Suspense, memo, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import PageLayout from '../../components/PageLayout';
import StatusPill from '../../components/StatusPill';
import DataTable from '../../components/DataTable';
import { Pagination, Select } from '../../components';
import MetricsGrid from '../../components/MetricsGrid';
import DeliveryCreationModal from '../../components/DeliveryCreationModal';
import useDeliveryNotifications from '../../hooks/useDeliveryNotifications';
import { useTableWithViews } from '../../hooks/useTableWithViews';
import { useStripeInvoices } from '../../hooks/useStripeInvoices';
import { useServerSentEvents } from '../../hooks/useServerSentEvents';
import { useTableViews } from '../../hooks/useTableViews';
import { usePageOptimization } from '../../hooks/usePageOptimization';
import { TableViewConfig } from '../../components/types/tableView';
import type { Invoice } from '../../types';

const InvoicesPageContent = memo(() => {
  // Hook d'optimisation de page
  const {
    isLoading: pageLoading,
    error: pageError,
    hasError,
    retry,
    trackUserAction,
    trackPageView,
    performanceMetrics,
  } = usePageOptimization({
    pageName: 'invoices',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
    preloadResources: ['/api/stripe/invoices', '/api/table-views', '/api/deliveries'],
  });
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const searchParams = useSearchParams();

  // Hook pour les factures Stripe
  const { invoices, loading, error, refetch: refetchInvoices } = useStripeInvoices();

  // Abonnement SSE Stripe: refetch automatique sur mise à jour
  const sse = useServerSentEvents({ url: '/api/stripe/sse', events: ['payment_update'], autoConnect: true });
  const sseDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  // Stabiliser la fonction de refetch
  const stableRefetch = useCallback(() => {
    refetchInvoices();
  }, [refetchInvoices]);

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
        stableRefetch();
      }, 300); // Augmenter le debounce à 300ms
    }
    return () => {
      if (sseDebounceRef.current) {
        clearTimeout(sseDebounceRef.current);
        sseDebounceRef.current = null;
      }
    };
  }, [sse.lastMessage, stableRefetch]);

  // Hook pour les notifications de livraison
  const { createDelivery, deliveries } = useDeliveryNotifications();

  // Normaliser les champs pour la table (createdAt/paidAt/deliveryId)
  const normalizedInvoices = useMemo(() => {
    return (invoices || []).map(inv => ({
      ...inv,
      createdAt: inv.created_at,
      paidAt: inv.paid_at,
      dueDate: inv.due_date,
      deliveryId: undefined,
    }));
  }, [invoices]);

  // Hook pour les vues de table
  const {
    views,
    loading: viewsLoading,
    createView,
    updateView,
    deleteView,
    duplicateView,
    setAsDefault,
  } = useTableViews('invoices');

  // Configuration par défaut des vues
  const defaultViewConfig: TableViewConfig = {
    visibleColumns: ['number', 'customer', 'total', 'status', 'createdAt', 'dueDate', 'paidAt', 'delivery'],
    columnOrder: ['number', 'customer', 'total', 'status', 'createdAt', 'dueDate', 'paidAt', 'delivery'],
    filters: [],
    searchQuery: '',
    searchFields: ['number', 'id', 'customer'],
    sortConfig: null,
    pageSize: 10,
    density: 'normal',
    showRowNumbers: false,
    stripedRows: true,
  };

  // Configuration de la table avec vues
  const {
    data: paginatedInvoices,
    pagination,
    sortConfig,
    filters,
    handleSort,
    handleFilter,
    handleSearch,
    handlePageChange,
    handlePageSizeChange,
    clearFilters,
    views: tableViews,
    loadView,
    saveCurrentView,
  } = useTableWithViews({
    data: normalizedInvoices,
    tableId: 'invoices',
    searchableFields: ['number', 'id', 'customer'],
    defaultViewConfig,
    // Utilisation des vues Supabase
    onSaveView: async view => {
      console.log('💾 Sauvegarde de la vue:', view.name);
      return await createView({
        name: view.name,
        description: view.description || '',
        table_id: 'invoices',
        is_default: view.isDefault || false,
        is_public: view.isPublic || false,
        config: view.config,
      });
    },
    onLoadViews: async tableId => {
      console.log('📥 Chargement des vues pour:', tableId);
      return views; // Utilise les vues du hook useTableViews
    },
    onDeleteView: async id => {
      console.log('🗑️ Suppression de la vue:', id);
      await deleteView(id);
    },
    onUpdateView: async (id, config) => {
      console.log('✏️ Mise à jour de la vue:', id, config);
      return await updateView(id, { config: config as any });
    },
  });

  // Les données viennent du hook useInvoices (Stripe API)

  // Appliquer le filtre de retard depuis l'URL
  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter === 'overdue') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      handleFilter('createdAt', thirtyDaysAgo.toISOString(), 'lt');
    }
  }, [searchParams, handleFilter]);

  // Gestion des filtres
  const handleStatusFilter = (status: string) => {
    if (status) {
      handleFilter('status', status, 'equals');
    } else {
      handleFilter('status', '', 'equals');
    }
  };

  // Gestion de la navigation vers les détails
  const handleRowClick = (invoice: Invoice) => {
    window.location.href = `/stripe/invoices/${invoice.id}`;
  };

  // Gestion de la création de livraison
  const handleCreateDelivery = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowDeliveryModal(true);
  };

  const handleDeliverySave = (deliveryData: any) => {
    createDelivery(deliveryData);
    setShowDeliveryModal(false);
    setSelectedInvoice(null);
  };

  // Vérifier si une facture a déjà une livraison
  const hasDelivery = (invoiceId: string) => {
    return deliveries?.some(d => d.invoiceId === invoiceId) || false;
  };

  // Métriques financières
  const financialMetrics = useMemo(
    () => [
      {
        title: 'CA total',
        value: `€${invoices.reduce((sum, i) => sum + i.total, 0) / 100}`,
        change: { value: 18.5, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '💰',
        color: 'green' as const,
        trend: { value: 18.5, direction: 'up' as const },
        description: "Chiffre d'affaires total",
      },
      {
        title: 'Factures impayées',
        value: invoices.filter(i => i.status === 'open').length,
        change: { value: 12, type: 'decrease' as const, period: 'vs mois dernier' },
        icon: '⏳',
        color: 'orange' as const,
        trend: { value: 12, direction: 'down' as const },
        description: 'Amélioration du recouvrement',
      },
      {
        title: 'Taux de paiement',
        value: `${Math.round((invoices.filter(i => i.status === 'paid').length / invoices.length) * 100)}%`,
        change: { value: 3.2, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '✅',
        color: 'blue' as const,
        trend: { value: 3.2, direction: 'up' as const },
        description: 'Excellent taux de paiement',
      },
      {
        title: 'Sans livraison',
        value: invoices.filter(i => i.status === 'paid' && !i.delivery_id).length,
        change: { value: 2, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '🎫',
        color: 'purple' as const,
        trend: { value: 2, direction: 'up' as const },
        description: 'Factures payées sans ticket',
      },
    ],
    [invoices]
  );

  const columns = useMemo(
    () => [
      {
        key: 'invoice',
        label: 'Facture',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {invoice.number?.charAt(invoice.number.length - 1) || 'F'}
            </div>
            <div>
              <a
                className="text-slate-900 dark:text-white font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                href={`/stripe/invoices/${invoice.id}`}
              >
                {invoice.number ?? invoice.id}
              </a>
            </div>
          </div>
        ),
      },
      {
        key: 'customer',
        label: 'Client',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm font-medium">
              {invoice.customer?.charAt(0) || 'C'}
            </div>
            <span className="text-slate-900 dark:text-white">{invoice.customer}</span>
          </div>
        ),
      },
      {
        key: 'total',
        label: 'Montant',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => (
          <span className="text-lg font-semibold text-slate-900 dark:text-white">
            {(invoice.total / 100).toFixed(0)} €
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => <StatusPill status={invoice.status} />,
      },
      {
        key: 'createdAt',
        label: 'Créée le',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: any) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
          </span>
        ),
      },
      {
        key: 'dueDate',
        label: 'Échéance',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: any) => {
          if (!invoice.dueDate) {
            return <span className="text-sm text-slate-400">—</span>;
          }
          
          const dueDate = new Date(invoice.dueDate);
          const today = new Date();
          const isOverdue = dueDate < today && invoice.status !== 'paid';
          
          return (
            <span className={`text-sm ${isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-600 dark:text-slate-400'}`}>
              {dueDate.toLocaleDateString('fr-FR')}
              {isOverdue && <span className="ml-1 text-xs">⚠️</span>}
            </span>
          );
        },
      },
      {
        key: 'paidAt',
        label: 'Payée le',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: any) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString('fr-FR') : '—'}
          </span>
        ),
      },
      {
        key: 'delivery',
        label: 'Livraison',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: any) => {
          if (invoice.status !== 'paid') {
            return <span className="text-sm text-slate-400">—</span>;
          }

          if (invoice.deliveryId) {
            return (
              <a
                href={`/deliveries/${invoice.deliveryId}`}
                className="inline-flex items-center px-2 py-1 text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 rounded-lg text-xs font-medium hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
              >
                Voir ticket
              </a>
            );
          }

          return (
            <button
              onClick={() => handleCreateDelivery(invoice)}
              className="inline-flex items-center px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
              title="Créer un ticket de livraison"
            >
              Créer
            </button>
          );
        },
      },
    ],
    [handleCreateDelivery]
  );

  // Configuration des filtres
  const filterConfigs = useMemo(() => {
    // Récupérer la valeur actuelle du filtre de statut
    const statusFilter = filters.find(f => f.key === 'status');
    const currentStatusValue = statusFilter?.value || '';

    // Récupérer la valeur actuelle du filtre de type (retard)
    const typeFilter = filters.find(f => f.key === 'createdAt');
    const currentTypeValue = typeFilter ? 'overdue' : '';

    return [
      {
        label: 'Statut',
        value: currentStatusValue,
        onChange: (value: string) => {
          if (value) {
            handleFilter('status', value, 'equals');
          } else {
            handleFilter('status', '', 'equals');
          }
        },
        options: [
          { value: '', label: 'Tous les statuts' },
          { value: 'paid', label: 'Payées' },
          { value: 'open', label: 'En attente' },
          { value: 'draft', label: 'Brouillon' },
          { value: 'void', label: 'Annulées' },
          { value: 'uncollectible', label: 'Impayables' },
        ],
      },
      {
        label: 'Type',
        value: currentTypeValue,
        onChange: (value: string) => {
          if (value === 'overdue') {
            // Filtrer les factures en retard (plus de 30 jours)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            handleFilter('createdAt', thirtyDaysAgo.toISOString(), 'lt');
          } else {
            handleFilter('createdAt', '', 'lt');
          }
        },
        options: [
          { value: '', label: 'Toutes les factures' },
          { value: 'overdue', label: 'En retard (>30 jours)' },
        ],
      },
    ];
  }, [filters, handleFilter]);

  // Actions de la toolbar
  const toolbarActions = useMemo(
    () => (
      <div className="flex gap-2">
        <button
          onClick={clearFilters}
          className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          Effacer les filtres
        </button>
        <button
          onClick={() => console.log('Export des factures')}
          className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
        >
          Exporter
        </button>
      </div>
    ),
    [clearFilters]
  );

  // Gestion des erreurs
  if (error) {
    return (
      <PageLayout
        title="Factures Stripe"
        description="Gérez vos factures Stripe et créez des tickets de livraison"
        stats={[]}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Erreur de chargement
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">{error}</p>
            <button
              onClick={refetchInvoices}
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
      title="Factures Stripe"
      stats={financialMetrics}
      search={{
        value: '',
        onChange: handleSearch,
        placeholder: 'Rechercher par numéro, client...',
        label: 'Rechercher',
      }}
      filters={filterConfigs}
      actions={toolbarActions}
      views={{
        views: views,
        currentView: null,
        isLoading: viewsLoading,
        onSelectView: loadView,
        onSaveCurrentView: saveCurrentView,
        onDeleteView: deleteView,
        onDuplicateView: duplicateView,
        onSetDefault: (id: string) => setAsDefault(id, 'invoices'),
        canCreateView: true,
        canDeleteView: view => !view.isDefault,
      }}
    >

      <div className="space-y-4">
        <DataTable
          data={paginatedInvoices}
          columns={columns}
          loading={loading}
          sortConfig={sortConfig}
          onSort={handleSort}
          onRowClick={handleRowClick}
          emptyState={{
            icon: '📄',
            title: 'Aucune facture trouvée',
            description: 'Vos factures Stripe apparaîtront ici',
            action: { label: 'Actualiser', onClick: refetchInvoices },
          }}
        />

        <Pagination
          currentPage={pagination.page}
          totalPages={Math.ceil(pagination.total / pagination.pageSize)}
          totalItems={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* Modal de création de livraison */}
      <DeliveryCreationModal
        isOpen={showDeliveryModal}
        onClose={() => {
          setShowDeliveryModal(false);
          setSelectedInvoice(null);
        }}
        onSave={handleDeliverySave}
        invoiceData={selectedInvoice || undefined}
      />
    </PageLayout>
  );
});

InvoicesPageContent.displayName = 'InvoicesPageContent';

export default function InvoicesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <InvoicesPageContent />
    </Suspense>
  );
}
