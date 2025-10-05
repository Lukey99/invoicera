'use client';
import { useState, useMemo, useEffect, Suspense, memo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import PageLayout from '../../components/PageLayout';
import StatusPill from '../../components/StatusPill';
import DataTable from '../../components/DataTable';
import { Pagination, MetricsGrid, Select } from '../../components';
import DeliveryCreationModal from '../../components/DeliveryCreationModal';
import useDeliveryNotifications from '../../hooks/useDeliveryNotifications';
import { useTableWithViews } from '../../hooks/useTableWithViews';
import { useInvoices } from '../../hooks/useInvoices';
import { useTableViews } from '../../hooks/useTableViews';
import { usePageOptimization } from '../../hooks/usePageOptimization';
import { TableViewConfig } from '../../components/types/tableView';
import { Invoice } from '../../lib/supabase/invoices';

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
    preloadResources: ['/api/invoices', '/api/table-views', '/api/deliveries'],
  });
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const searchParams = useSearchParams();

  // Hook pour les factures Supabase
  const {
    invoices,
    loading,
    error,
    refetch: refetchInvoices,
    updateInvoice,
    getInvoicesWithoutDelivery,
  } = useInvoices();

  // Hook pour les notifications de livraison
  const { createDelivery, deliveries } = useDeliveryNotifications();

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
    visibleColumns: ['number', 'customer', 'total', 'status', 'createdAt', 'paidAt', 'delivery'],
    columnOrder: ['number', 'customer', 'total', 'status', 'createdAt', 'paidAt', 'delivery'],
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
    data: invoices,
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

  // Données mockées pour les tests
  const mockInvoices = [
    {
      id: 'in_001',
      number: 'INV-2025-001',
      status: 'paid',
      customer: 'Boutique Mode Paris',
      total: 125000,
      currency: 'eur',
      createdAt: '2025-01-15T10:00:00Z',
      paidAt: '2025-01-16T14:30:00Z',
      deliveryId: 'del_001',
    },
    {
      id: 'in_002',
      number: 'INV-2025-002',
      status: 'open',
      customer: 'Fashion Store Lyon',
      total: 85000,
      currency: 'eur',
      createdAt: '2025-01-10T09:00:00Z',
      paidAt: null,
      deliveryId: null,
    },
    {
      id: 'in_003',
      number: 'INV-2025-003',
      status: 'paid',
      customer: 'Kids Fashion',
      total: 32000,
      currency: 'eur',
      createdAt: '2025-01-08T08:00:00Z',
      paidAt: '2025-01-09T11:15:00Z',
      deliveryId: 'del_002',
    },
    {
      id: 'in_004',
      number: 'INV-2025-004',
      status: 'open',
      customer: 'Luxury Accessories',
      total: 180000,
      currency: 'eur',
      createdAt: '2025-01-05T14:00:00Z',
      paidAt: null,
      deliveryId: null,
    },
    {
      id: 'in_005',
      number: 'INV-2025-005',
      status: 'paid',
      customer: 'Accessories Plus',
      total: 95000,
      currency: 'eur',
      createdAt: '2025-01-13T12:00:00Z',
      paidAt: '2025-01-14T16:45:00Z',
      deliveryId: null, // Pas de livraison créée
    },
    {
      id: 'in_006',
      number: 'INV-2025-006',
      status: 'open',
      customer: 'Denim Store',
      total: 68000,
      currency: 'eur',
      createdAt: '2025-01-16T08:30:00Z',
      paidAt: null,
      deliveryId: null,
    },
  ];

  // Les données viennent maintenant de Supabase via le hook useInvoices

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
              <p className="text-xs text-slate-500 dark:text-slate-400">ID: {invoice.id}</p>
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
        render: (invoice: Invoice) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {invoice.created_at ? new Date(invoice.created_at).toLocaleDateString('fr-FR') : 'N/A'}
          </span>
        ),
      },
      {
        key: 'paidAt',
        label: 'Payée le',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {invoice.paid_at ? new Date(invoice.paid_at).toLocaleDateString('fr-FR') : '—'}
          </span>
        ),
      },
      {
        key: 'delivery',
        label: 'Livraison',
        width: 'w-1/6',
        sortable: true,
        render: (invoice: Invoice) => {
          if (invoice.status !== 'paid') {
            return <span className="text-sm text-slate-400">—</span>;
          }

          if (invoice.delivery_id) {
            return (
              <a
                href={`/deliveries/${invoice.delivery_id}`}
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
  const filters = useMemo(
    () => [
      {
        label: 'Statut',
        value: '',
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
        value: '',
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
    ],
    [handleFilter]
  );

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
      description="Gérez vos factures Stripe et créez des tickets de livraison"
      stats={financialMetrics}
      search={{
        value: '',
        onChange: handleSearch,
        placeholder: 'Rechercher par numéro, client...',
        label: 'Rechercher',
      }}
      filters={filters}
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
      {/* Métriques financières */}
      <div className="mb-6"></div>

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
