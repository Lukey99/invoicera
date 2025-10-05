'use client';
import { useMemo, memo, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, MetricsGrid } from '../components';
import { useTableWithViews } from '../hooks/useTableWithViews';
import { useClients } from '../hooks/useClients';
import { useTableViews } from '../hooks/useTableViews';
import { usePageOptimization } from '../hooks/usePageOptimization';
import { TableViewConfig } from '../components/types/tableView';
import { Client } from '../lib/supabase/clients';

const ClientsPage = memo(() => {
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
    pageName: 'clients',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
    preloadResources: ['/api/clients', '/api/table-views'],
  });
  // Hook pour les clients Supabase
  const { clients, loading, error, refetch: refetchClients } = useClients();

  // Hook pour les vues de table
  const {
    views,
    loading: viewsLoading,
    createView,
    updateView,
    deleteView,
    duplicateView,
    setAsDefault,
  } = useTableViews('clients');

  // Configuration par défaut des vues
  const defaultViewConfig: TableViewConfig = {
    visibleColumns: ['name', 'type', 'category', 'totalOrders', 'totalValue', 'lastOrderDate'],
    columnOrder: ['name', 'type', 'category', 'totalOrders', 'totalValue', 'lastOrderDate'],
    filters: [],
    searchQuery: '',
    searchFields: ['name', 'email', 'id', 'city', 'country'],
    sortConfig: null,
    pageSize: 10,
    density: 'normal',
    showRowNumbers: false,
    stripedRows: true,
  };

  // Configuration de la table avec vues
  const {
    data: paginatedClients,
    pagination,
    sortConfig,
    handleSort,
    handleSearch,
    handlePageChange,
    handlePageSizeChange,
    clearFilters,
    views: tableViews,
    loadView,
    saveCurrentView,
  } = useTableWithViews({
    data: clients,
    tableId: 'clients',
    searchableFields: ['name', 'email', 'id', 'city', 'country'],
    defaultViewConfig,
    // Utilisation des vues Supabase
    onSaveView: async view => {
      console.log('💾 Sauvegarde de la vue:', view.name);
      return await createView({
        name: view.name,
        description: view.description || '',
        table_id: 'clients',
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

  // Les données viennent maintenant de Supabase via le hook useClients

  // Pas de filtres supplémentaires pour les clients

  // Métriques clients
  const clientMetrics = useMemo(
    () => [
      {
        title: 'Total clients',
        value: clients.length,
        change: { value: 15, type: 'increase' as const, period: 'ce mois' },
        icon: '👥',
        color: 'blue' as const,
        trend: { value: 15, direction: 'up' as const },
        description: 'Nouveaux clients mode',
      },
      {
        title: 'Clients VIP',
        value: clients.filter(c => c.status === 'VIP').length,
        change: { value: 2, type: 'increase' as const, period: 'ce mois' },
        icon: '👑',
        color: 'purple' as const,
        trend: { value: 2, direction: 'up' as const },
        description: 'Clients haut de gamme',
      },
      {
        title: 'CA total clients',
        value: clients.reduce((sum, c) => sum + (c.total_value || 0), 0),
        change: { value: 18, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '💰',
        color: 'green' as const,
        trend: { value: 18, direction: 'up' as const },
        description: "Chiffre d'affaires total",
      },
      {
        title: 'Commandes moyennes',
        value: Math.round(
          clients.reduce((sum, c) => sum + (c.total_orders || 0), 0) / clients.length
        ),
        change: { value: 3, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '📦',
        color: 'orange' as const,
        trend: { value: 3, direction: 'up' as const },
        description: 'Commandes par client',
      },
    ],
    [clients]
  );

  const columns = useMemo(
    () => [
      {
        key: 'name',
        label: 'Client',
        width: 'flex-1',
        sortable: true,
        render: (client: Client) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {client.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-slate-900 dark:text-white font-medium">{client.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">ID: {client.id}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'email',
        label: 'Contact',
        width: 'flex-1',
        sortable: true,
        render: (client: Client) => (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
              📧
            </div>
            <span className="text-slate-900 dark:text-white">{client.email || '—'}</span>
          </div>
        ),
      },
      {
        key: 'type',
        label: 'Type',
        width: 'w-32',
        sortable: true,
        render: (client: Client) => (
          <span className="text-slate-900 dark:text-white">{client.type || '—'}</span>
        ),
      },
      {
        key: 'total_orders',
        label: 'Commandes',
        width: 'w-24',
        sortable: true,
        render: (client: Client) => (
          <span className="text-slate-900 dark:text-white">{client.total_orders || 0}</span>
        ),
      },
      {
        key: 'total_value',
        label: 'Valeur',
        width: 'w-32',
        sortable: true,
        render: (client: Client) => (
          <span className="text-slate-900 dark:text-white">
            €{(client.total_value || 0).toLocaleString()}
          </span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-24',
        render: () => (
          <div className="flex items-center justify-center gap-2">
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Modifier le client"
              aria-label="Modifier le client"
            >
              ✏️
            </button>
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-all"
              title="Voir les factures"
              aria-label="Voir les factures du client"
            >
              🧾
            </button>
          </div>
        ),
      },
    ],
    []
  );

  // Actions de la toolbar optimisées
  const toolbarActions = useMemo(
    () => (
      <div className="flex gap-2">
        <button
          onClick={useCallback(() => {
            clearFilters();
            trackUserAction('clear_filters', { page: 'clients' });
          }, [clearFilters, trackUserAction])}
          className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          Effacer les filtres
        </button>
        <button
          onClick={useCallback(() => {
            console.log('Export des clients');
            trackUserAction('export_clients', { page: 'clients' });
          }, [trackUserAction])}
          className="px-4 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 transition-colors"
        >
          Exporter
        </button>
        <button
          onClick={useCallback(() => {
            trackUserAction('create_client', { page: 'clients' });
          }, [trackUserAction])}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          + Nouveau client
        </button>
      </div>
    ),
    [clearFilters, trackUserAction]
  );

  // Gestion des erreurs optimisée
  if (hasError || error) {
    return (
      <PageLayout
        title="Clients Mode"
        description="Gérez vos clients de prêt-à-porter et leurs commandes"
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
              onClick={useCallback(() => {
                retry();
                refetchClients();
                trackUserAction('retry_page', { page: 'clients' });
              }, [retry, refetchClients, trackUserAction])}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  // État de chargement optimisé
  if (pageLoading || loading) {
    return (
      <PageLayout
        title="Clients Mode"
        description="Gérez vos clients de prêt-à-porter et leurs commandes"
        stats={[]}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Chargement des clients...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Clients Mode"
      description="Gérez vos clients de prêt-à-porter et leurs commandes"
      stats={clientMetrics}
      search={{
        value: '',
        onChange: useCallback(
          (value: string) => {
            handleSearch(value);
            trackUserAction('search_clients', { query: value, page: 'clients' });
          },
          [handleSearch, trackUserAction]
        ),
        placeholder: 'Rechercher par nom, ville, type...',
        label: 'Rechercher',
      }}
      actions={toolbarActions}
      views={{
        views: views,
        currentView: null,
        isLoading: viewsLoading,
        onSelectView: useCallback(
          (view: any) => {
            loadView(view.id);
            trackUserAction('select_view', { viewId: view.id, page: 'clients' });
          },
          [loadView, trackUserAction]
        ),
        onSaveCurrentView: useCallback(
          async (name: string, description?: string, isPublic?: boolean) => {
            const view = await saveCurrentView(name);
            trackUserAction('save_view', { viewName: name, page: 'clients' });
            return view;
          },
          [saveCurrentView, trackUserAction]
        ),
        onDeleteView: useCallback(
          async (viewId: string) => {
            await deleteView(viewId);
            trackUserAction('delete_view', { viewId, page: 'clients' });
          },
          [deleteView, trackUserAction]
        ),
        onDuplicateView: useCallback(
          async (viewId: string, newName: string) => {
            const view = await duplicateView(viewId, newName);
            trackUserAction('duplicate_view', { viewId, page: 'clients' });
            return view;
          },
          [duplicateView, trackUserAction]
        ),
        onSetDefault: useCallback(
          async (id: string) => {
            await setAsDefault(id, 'clients');
            trackUserAction('set_default_view', { viewId: id, page: 'clients' });
          },
          [setAsDefault, trackUserAction]
        ),
        canCreateView: true,
        canDeleteView: view => !view.isDefault,
      }}
    >
      {/* Métriques clients */}
      <div className="mb-6"></div>

      <div className="space-y-4">
        <DataTable
          data={paginatedClients}
          columns={columns}
          loading={loading}
          sortConfig={sortConfig}
          onSort={useCallback(
            (key: string) => {
              handleSort(key);
              trackUserAction('sort_table', { column: key, direction: 'asc', page: 'clients' });
            },
            [handleSort, trackUserAction]
          )}
          emptyState={{
            icon: '👥',
            title: 'Aucun client',
            description: 'Ajoutez votre premier client pour commencer',
            action: {
              label: 'Ajouter un client',
              onClick: useCallback(() => {
                console.log('Ajouter client');
                trackUserAction('create_client_from_empty', { page: 'clients' });
              }, [trackUserAction]),
            },
          }}
        />

        <Pagination
          currentPage={pagination.page}
          totalPages={Math.ceil(pagination.total / pagination.pageSize)}
          totalItems={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={useCallback(
            (page: number) => {
              handlePageChange(page);
              trackUserAction('change_page', { page, pageName: 'clients' });
            },
            [handlePageChange, trackUserAction]
          )}
          onPageSizeChange={useCallback(
            (pageSize: number) => {
              handlePageSizeChange(pageSize);
              trackUserAction('change_page_size', { pageSize, page: 'clients' });
            },
            [handlePageSizeChange, trackUserAction]
          )}
        />
      </div>
    </PageLayout>
  );
});

ClientsPage.displayName = 'ClientsPage';

export default ClientsPage;
