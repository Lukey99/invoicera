'use client';
import { useMemo, memo, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, SortableHeader, MetricsGrid, Select } from '../components';
import { useTableWithViews } from '../hooks/useTableWithViews';
import { useDeliveries } from '../hooks/useDeliveries';
import { useTableViews } from '../hooks/useTableViews';
import { usePageOptimization } from '../hooks/usePageOptimization';
import { TableViewConfig } from '../components/types/tableView';
import { Delivery } from '../lib/supabase/deliveries';

const DeliveriesPage = memo(() => {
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
    pageName: 'deliveries',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
    preloadResources: ['/api/deliveries', '/api/table-views'],
  });
  // Hook pour les livraisons Supabase
  const {
    deliveries,
    loading,
    error,
    refetch: refetchDeliveries,
    updateDeliveryStatus,
  } = useDeliveries();

  // Hook pour les vues de table
  const {
    views,
    loading: viewsLoading,
    createView,
    updateView,
    deleteView,
    duplicateView,
    setAsDefault,
  } = useTableViews('deliveries');

  // Configuration par défaut des vues
  const defaultViewConfig: TableViewConfig = {
    visibleColumns: ['reference', 'collection', 'status', 'supplier', 'deliveryDate', 'updatedAt'],
    columnOrder: ['reference', 'collection', 'status', 'supplier', 'deliveryDate', 'updatedAt'],
    filters: [],
    searchQuery: '',
    searchFields: ['reference', 'id', 'stripe_invoice_ref_id', 'collection', 'supplier'],
    sortConfig: null,
    pageSize: 10,
    density: 'normal',
    showRowNumbers: false,
    stripedRows: true,
  };

  // Configuration de la table avec vues
  const {
    data: paginatedDeliveries,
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
    data: deliveries,
    tableId: 'deliveries',
    searchableFields: ['reference', 'id', 'stripe_invoice_ref_id', 'collection', 'supplier'],
    defaultViewConfig,
    // Utilisation des vues Supabase
    onSaveView: async view => {
      console.log('💾 Sauvegarde de la vue:', view.name);
      return await createView({
        name: view.name,
        description: view.description || '',
        table_id: 'deliveries',
        is_default: view.isDefault || false,
        is_public: view.isPublic || false,
        config: view.config,
      });
    },
    onLoadViews: async tableId => {
      console.log('📥 Chargement des vues pour:', tableId);
      return views;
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

  // Les données viennent maintenant de Supabase via le hook useDeliveries

  // Gestion du filtre de statut
  const handleStatusFilter = (status: string) => {
    if (status) {
      handleFilter('status', status, 'equals');
    } else {
      handleFilter('status', '', 'equals');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await updateDeliveryStatus(id, status);
  };

  // Métriques pour les tickets de livraison
  const deliveryMetrics = useMemo(
    () => [
      {
        title: 'Total tickets',
        value: deliveries.length,
        change: { value: 8, type: 'increase' as const, period: 'vs semaine dernière' },
        icon: '🎫',
        color: 'blue' as const,
        trend: { value: 8, direction: 'up' as const },
        description: 'Tickets créés',
      },
      {
        title: 'En cours',
        value: deliveries.filter(d => d.status === 'En transit').length,
        change: { value: 5, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '🚚',
        color: 'orange' as const,
        trend: { value: 5, direction: 'up' as const },
        description: 'Tickets en cours',
      },
      {
        title: 'Livrés',
        value: deliveries.filter(d => d.status === 'Livré').length,
        change: { value: 12, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '✅',
        color: 'green' as const,
        trend: { value: 12, direction: 'up' as const },
        description: 'Tickets terminés',
      },
      {
        title: 'En retard',
        value: deliveries.filter(d => d.status === 'En retard').length,
        change: { value: 1, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '⚠️',
        color: 'red' as const,
        trend: { value: 1, direction: 'up' as const },
        description: 'Nécessitent un suivi',
      },
    ],
    [deliveries]
  );

  const columns = useMemo(
    () => [
      {
        key: 'delivery',
        label: 'Ticket',
        width: 'w-1/4',
        sortable: true,
        render: (delivery: Delivery) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {delivery.reference.charAt(delivery.reference.length - 1)}
            </div>
            <div>
              <a
                className="text-slate-900 dark:text-white font-medium hover:text-green-600 dark:hover:text-green-400 transition-colors"
                href={`/deliveries/${delivery.id}`}
              >
                {delivery.reference}
              </a>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {delivery.collection} • {delivery.category}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'collection',
        label: 'Collection',
        width: 'w-1/6',
        sortable: true,
        render: (delivery: Delivery) => (
          <div className="flex flex-col">
            <span className="font-medium text-slate-900 dark:text-white">
              {delivery.collection || 'N/A'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {delivery.season || 'N/A'}
            </span>
          </div>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        align: 'left' as const,
        width: 'w-1/6',
        sortable: true,
        render: (delivery: Delivery) => {
          const statusConfig = {
            'En attente': {
              color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
              icon: '⏳',
            },
            'En transit': {
              color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
              icon: '🚚',
            },
            Livré: {
              color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
              icon: '✅',
            },
            'En retard': {
              color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
              icon: '⚠️',
            },
          };
          const config =
            statusConfig[delivery.status as keyof typeof statusConfig] ||
            statusConfig['En attente'];

          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}
            >
              {config.icon} {delivery.status}
            </span>
          );
        },
      },
      {
        key: 'supplier',
        label: 'Fournisseur',
        width: 'w-1/6',
        sortable: true,
        render: (delivery: Delivery) => (
          <div className="flex flex-col">
            <span className="font-medium text-slate-900 dark:text-white">
              {delivery.supplier || 'N/A'}
            </span>
            {delivery.order_quantity && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                📦 {delivery.order_quantity.toLocaleString()} pièces
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'deliveryDate',
        label: 'Date livraison',
        width: 'w-1/6',
        sortable: true,
        render: (delivery: Delivery) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {delivery.delivery_date
              ? new Date(delivery.delivery_date).toLocaleDateString('fr-FR')
              : 'N/A'}
          </span>
        ),
      },
      {
        key: 'invoice',
        label: 'Facture',
        width: 'w-1/4',
        sortable: true,
        render: (delivery: Delivery) =>
          delivery.stripe_invoice_ref_id ? (
            <a
              href={`/stripe/invoices/${delivery.stripe_invoice_ref_id}`}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
            >
              {delivery.stripe_invoice_ref_id}
            </a>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">—</span>
          ),
      },
      {
        key: 'updatedAt',
        label: 'Dernière MAJ',
        width: 'w-1/4',
        sortable: true,
        render: (delivery: Delivery) => (
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {delivery.updated_at ? new Date(delivery.updated_at).toLocaleString('fr-FR') : 'N/A'}
          </span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-20',
        render: (delivery: Delivery) => (
          <a
            href={`/deliveries/${delivery.id}`}
            className="inline-flex items-center justify-center px-3 py-1 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all text-xs font-medium"
            title="Voir détails"
            aria-label="Voir détails de la livraison"
          >
            Voir
          </a>
        ),
      },
    ],
    []
  );

  // Configuration des filtres
  const filters = useMemo(
    () => [
      {
        label: 'Statut',
        value: '',
        onChange: handleStatusFilter,
        options: [
          { value: '', label: 'Tous les statuts' },
          { value: 'En attente', label: 'En attente' },
          { value: 'En transit', label: 'En transit' },
          { value: 'Livré', label: 'Livré' },
          { value: 'En retard', label: 'En retard' },
        ],
      },
      {
        label: 'Collection',
        value: '',
        onChange: (value: string) => {
          if (value) {
            handleFilter('collection', value, 'equals');
          } else {
            handleFilter('collection', '', 'equals');
          }
        },
        options: [
          { value: '', label: 'Toutes les collections' },
          { value: 'Printemps 2025', label: 'Printemps 2025' },
          { value: 'Été 2025', label: 'Été 2025' },
          { value: 'Automne 2025', label: 'Automne 2025' },
          { value: 'Hiver 2025', label: 'Hiver 2025' },
        ],
      },
    ],
    [handleStatusFilter, handleFilter]
  );

  // Actions de la toolbar
  const toolbarActions = useMemo(
    () => (
      <div className="flex gap-2">
        <button
          onClick={() => console.log('Créer un nouveau ticket de livraison')}
          className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
        >
          + Nouveau Ticket
        </button>
        <button
          onClick={clearFilters}
          className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          Effacer les filtres
        </button>
        <button
          onClick={() => console.log('Export des tickets')}
          className="px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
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
        title="Tickets de Livraison"
        description="Créez et gérez manuellement vos tickets de livraison"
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
              onClick={refetchDeliveries}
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
      title="Tickets de Livraison"
      description="Créez et gérez manuellement vos tickets de livraison"
      stats={deliveryMetrics}
      search={{
        value: '',
        onChange: handleSearch,
        placeholder: 'Rechercher par référence, client ou statut...',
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
        onSetDefault: (id: string) => setAsDefault(id, 'deliveries'),
        canCreateView: true,
        canDeleteView: view => !view.isDefault,
      }}
    >
      {/* Métriques de livraison */}
      <div className="mb-6"></div>

      <div className="space-y-4">
        <DataTable
          data={paginatedDeliveries}
          columns={columns}
          loading={loading}
          sortConfig={sortConfig}
          onSort={handleSort}
          emptyState={{
            icon: '🎫',
            title: 'Aucun ticket de livraison',
            description: 'Créez votre premier ticket de livraison pour commencer',
            action: { label: 'Nouveau ticket', onClick: () => console.log('Créer ticket') },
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
    </PageLayout>
  );
});

DeliveriesPage.displayName = 'DeliveriesPage';

export default DeliveriesPage;
