'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, MetricsGrid } from '../components';
import { useTableWithViews } from '../hooks/useTableWithViews';
import { TableViewConfig } from '../components/types/tableView';

type Client = {
  id: string;
  name: string;
  email?: string;
  type?: string;
  category?: string;
  totalOrders?: number;
  totalValue?: number;
  lastOrderDate?: string;
  status?: string;
  city?: string;
  country?: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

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
    views,
    loadView,
    saveCurrentView,
  } = useTableWithViews({
    data: clients,
    tableId: 'clients',
    searchableFields: ['name', 'email', 'id', 'city', 'country'],
    defaultViewConfig,
    // Simulation de la persistance
    onSaveView: async view => {
      console.log('💾 Sauvegarde de la vue:', view.name);
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        ...view,
        id: `view_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },
    onLoadViews: async tableId => {
      // console.log('📥 Chargement des vues pour:', tableId);
      await new Promise(resolve => setTimeout(resolve, 300));
      return [
        {
          id: 'view_default',
          name: 'Vue par défaut',
          description: 'Vue standard des clients',
          tableId: 'clients',
          isDefault: true,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: defaultViewConfig,
        },
        {
          id: 'view_with_email',
          name: 'Avec email',
          description: 'Clients avec adresse email',
          tableId: 'clients',
          isDefault: false,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: {
            ...defaultViewConfig,
            filters: [{ key: 'email', value: '', operator: 'contains' }],
          },
        },
        {
          id: 'view_compact',
          name: 'Vue compacte',
          description: 'Vue simplifiée pour un aperçu rapide',
          tableId: 'clients',
          isDefault: false,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: {
            ...defaultViewConfig,
            visibleColumns: ['name'],
            columnOrder: ['name'],
            density: 'compact',
            pageSize: 20,
          },
        },
      ];
    },
    onDeleteView: async id => {
      console.log('🗑️ Suppression de la vue:', id);
      await new Promise(resolve => setTimeout(resolve, 300));
    },
    onUpdateView: async (id, config) => {
      console.log('✏️ Mise à jour de la vue:', id, config);
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        id,
        name: 'Vue mise à jour',
        description: 'Vue mise à jour',
        tableId: 'clients',
        isDefault: false,
        isPublic: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        config: { ...defaultViewConfig, ...config },
      };
    },
  });

  useEffect(() => {
    const mockClients: Client[] = [
      {
        id: 'client_001',
        name: 'Boutique Mode Paris',
        email: 'contact@boutiquemodeparis.com',
        type: 'Boutique',
        category: 'Femme',
        totalOrders: 15,
        totalValue: 125000,
        lastOrderDate: '2025-01-15T10:00:00Z',
        status: 'Actif',
        city: 'Paris',
        country: 'France',
      },
      {
        id: 'client_002',
        name: 'Fashion Store Lyon',
        email: 'info@fashionstorelyon.com',
        type: 'Chaîne',
        category: 'Mixte',
        totalOrders: 8,
        totalValue: 85000,
        lastOrderDate: '2025-01-10T09:00:00Z',
        status: 'Actif',
        city: 'Lyon',
        country: 'France',
      },
      {
        id: 'client_003',
        name: 'Kids Fashion',
        email: 'orders@kidsfashion.com',
        type: 'Spécialisé',
        category: 'Enfant',
        totalOrders: 12,
        totalValue: 32000,
        lastOrderDate: '2025-01-08T08:00:00Z',
        status: 'Actif',
        city: 'Marseille',
        country: 'France',
      },
      {
        id: 'client_004',
        name: 'Luxury Accessories',
        email: 'contact@luxuryaccessories.com',
        type: 'Luxe',
        category: 'Accessoires',
        totalOrders: 5,
        totalValue: 180000,
        lastOrderDate: '2025-01-05T14:00:00Z',
        status: 'VIP',
        city: 'Monaco',
        country: 'Monaco',
      },
      {
        id: 'client_005',
        name: 'Accessories Plus',
        email: 'orders@accessoriesplus.com',
        type: 'Grossiste',
        category: 'Accessoires',
        totalOrders: 20,
        totalValue: 95000,
        lastOrderDate: '2025-01-13T12:00:00Z',
        status: 'Actif',
        city: 'Lille',
        country: 'France',
      },
      {
        id: 'client_006',
        name: 'Denim Store',
        email: 'info@denimstore.com',
        type: 'Boutique',
        category: 'Femme',
        totalOrders: 7,
        totalValue: 68000,
        lastOrderDate: '2025-01-16T08:30:00Z',
        status: 'Actif',
        city: 'Toulouse',
        country: 'France',
      },
    ];
    setClients(mockClients);
    setLoading(false);
  }, []);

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
        value: clients.reduce((sum, c) => sum + (c.totalValue || 0), 0),
        change: { value: 18, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '💰',
        color: 'green' as const,
        trend: { value: 18, direction: 'up' as const },
        description: 'Chiffre d\'affaires total',
      },
      {
        title: 'Commandes moyennes',
        value: Math.round(clients.reduce((sum, c) => sum + (c.totalOrders || 0), 0) / clients.length),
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
        key: 'client',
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
        key: 'contact',
        label: 'Contact',
        width: 'flex-1',
        sortable: true,
        render: (client: Client) => (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
              📧
            </div>
            <span className="text-slate-900 dark:text-white">{client.email ?? '—'}</span>
          </div>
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
          onClick={() => console.log('Export des clients')}
          className="px-4 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 transition-colors"
        >
          Exporter
        </button>
        <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl">
          + Nouveau client
        </button>
      </div>
    ),
    [clearFilters]
  );

  return (
    <PageLayout
      title="Clients Mode"
      description="Gérez vos clients de prêt-à-porter et leurs commandes"
      stats={clientMetrics}
      search={{
        value: '',
        onChange: handleSearch,
        placeholder: 'Rechercher par nom, ville, type...',
        label: 'Rechercher',
      }}
      actions={toolbarActions}
      views={views}
    >
      {/* Métriques clients */}
      <div className="mb-6"></div>

      <div className="space-y-4">
        <DataTable
          data={paginatedClients}
          columns={columns}
          loading={loading}
          sortConfig={sortConfig}
          onSort={handleSort}
          emptyState={{
            icon: '👥',
            title: 'Aucun client',
            description: 'Ajoutez votre premier client pour commencer',
            action: { label: 'Ajouter un client', onClick: () => console.log('Ajouter client') },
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
}
