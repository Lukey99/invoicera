'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, MetricsGrid } from '../components';
import { useTableData } from '../hooks/useTableData';

type Client = {
  id: string;
  name: string;
  email?: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  // Configuration de la table avec tri et pagination
  const {
    data: paginatedClients,
    pagination,
    sortConfig,
    handleSort,
    handleSearch,
    handlePageChange,
    handlePageSizeChange,
  } = useTableData({
    data: clients,
    searchableFields: ['name', 'email', 'id'],
    initialPageSize: 10,
  });

  useEffect(() => {
    const mockClients: Client[] = [
      { id: 'c_1', name: 'Acme Corp', email: 'billing@acme.test' },
      { id: 'c_2', name: 'Beta SARL', email: 'contact@beta.test' },
      { id: 'c_3', name: 'Gamma Ltd', email: 'info@gamma.test' },
    ];
    setClients(mockClients);
    setLoading(false);
  }, []);

  // Pas de filtres supplémentaires pour les clients

  // Métriques clients
  const clientMetrics = useMemo(
    () => [
      {
        title: 'Nouveaux clients',
        value: '12',
        change: { value: 25, type: 'increase' as const, period: 'ce mois' },
        icon: '👥',
        color: 'blue' as const,
        trend: { value: 25, direction: 'up' as const },
        description: 'Croissance de la base client',
      },
      {
        title: 'Clients actifs',
        value: clients.length,
        change: { value: 8.5, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '⭐',
        color: 'green' as const,
        trend: { value: 8.5, direction: 'up' as const },
        description: 'Fidélisation réussie',
      },
      {
        title: 'Taux de rétention',
        value: '94%',
        change: { value: 2.1, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '🔄',
        color: 'purple' as const,
        trend: { value: 2.1, direction: 'up' as const },
        description: 'Excellente rétention',
      },
      {
        title: 'Satisfaction',
        value: '4.7/5',
        change: { value: 0.3, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '😊',
        color: 'orange' as const,
        trend: { value: 0.3, direction: 'up' as const },
        description: 'Clients très satisfaits',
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

  return (
        <PageLayout
          title="Clients"
          description="Gérez votre base de clients"
          stats={{ label: 'client' + (clients.length > 1 ? 's' : ''), value: clients.length }}
          actions={
            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              + Nouveau client
            </button>
          }
        >
      {/* Métriques clients */}
      <div className="mb-6">
        <MetricsGrid metrics={clientMetrics} columns={4} />
      </div>
      
      {/* Barre de recherche */}
      <div className="mb-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <input
            data-testid="search-input"
            type="text"
            placeholder="Nom, email..."
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>
      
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
