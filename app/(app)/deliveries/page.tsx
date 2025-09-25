'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, SortableHeader, MetricsGrid, Select } from '../components';
import { useTableData } from '../hooks/useTableData';

type Delivery = {
  id: string;
  reference: string;
  status: string;
  stripeInvoiceRefId?: string;
  updatedAt: string;
};

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  // Configuration de la table avec tri et pagination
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
  } = useTableData({
    data: deliveries,
    searchableFields: ['reference', 'id', 'stripeInvoiceRefId'],
    initialPageSize: 10,
  });

  useEffect(() => {
    const mockDeliveries: Delivery[] = [
      {
        id: 'del_001',
        reference: 'LIV-2025-00001',
        status: 'pending',
        stripeInvoiceRefId: 'in_001',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'del_002',
        reference: 'LIV-2025-00002',
        status: 'in_transit',
        stripeInvoiceRefId: 'in_002',
        updatedAt: new Date().toISOString(),
      },
    ];
    setDeliveries(mockDeliveries);
    setLoading(false);
  }, []);

  // Gestion du filtre de statut
  const handleStatusFilter = (status: string) => {
    if (status) {
      handleFilter('status', status, 'equals');
    } else {
      handleFilter('status', '', 'equals');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setDeliveries(prev =>
      prev.map(d => (d.id === id ? { ...d, status, updatedAt: new Date().toISOString() } : d))
    );
  };

  // Métriques pour les livraisons
  const deliveryMetrics = useMemo(
    () => [
      {
        title: 'Livraisons en cours',
        value: deliveries.filter(d => d.status === 'in_transit').length,
        change: { value: 15, type: 'increase' as const, period: 'vs semaine dernière' },
        icon: '🚚',
        color: 'blue' as const,
        trend: { value: 15, direction: 'up' as const },
        description: 'En augmentation',
      },
      {
        title: 'Taux de livraison',
        value: '94%',
        change: { value: 2.1, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '✅',
        color: 'green' as const,
        trend: { value: 2.1, direction: 'up' as const },
        description: 'Excellent taux de réussite',
      },
      {
        title: 'Temps moyen',
        value: '1.8 jours',
        change: { value: 12, type: 'decrease' as const, period: 'vs mois dernier' },
        icon: '⏱️',
        color: 'orange' as const,
        trend: { value: 12, direction: 'down' as const },
        description: 'Amélioration continue',
      },
      {
        title: 'Retours',
        value: '2.3%',
        change: { value: 0.5, type: 'decrease' as const, period: 'vs mois dernier' },
        icon: '🔄',
        color: 'red' as const,
        trend: { value: 0.5, direction: 'down' as const },
        description: 'Taux de retour en baisse',
      },
    ],
    [deliveries]
  );

  const columns = useMemo(
    () => [
      {
        key: 'delivery',
        label: 'Livraison',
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
              <p className="text-xs text-slate-500 dark:text-slate-400">ID: {delivery.id}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        align: 'left' as const,
        width: 'w-1/4',
        sortable: true,
        render: (delivery: Delivery) => (
          <Select
            aria-label={`Changer statut ${delivery.reference}`}
            selectClassName="w-32 h-8 text-xs"
            value={delivery.status}
            onChange={e => updateStatus(delivery.id, e.target.value)}
          >
            <option value="pending">En attente</option>
            <option value="in_transit">En transit</option>
            <option value="delivered">Livré</option>
          </Select>
        ),
      },
      {
        key: 'invoice',
        label: 'Facture',
        width: 'w-1/4',
        sortable: true,
        render: (delivery: Delivery) =>
          delivery.stripeInvoiceRefId ? (
            <a
              href={`/stripe/invoices/${delivery.stripeInvoiceRefId}`}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
            >
              {delivery.stripeInvoiceRefId}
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
            {new Date(delivery.updatedAt).toLocaleString('fr-FR')}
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

  return (
        <PageLayout
          title="Livraisons"
          description="Gérez vos livraisons et statuts de stock"
          stats={{ label: 'livraison' + (deliveries.length > 1 ? 's' : ''), value: deliveries.length }}
        >
          {/* Métriques de livraison */}
          <div className="mb-6">
            <MetricsGrid metrics={deliveryMetrics} columns={4} />
          </div>
          
          {/* Barre de recherche et filtres */}
          <div className="mb-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <input
                    data-testid="search-input"
                    type="text"
                    placeholder="Rechercher par référence, ID ou facture..."
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
                <div className="sm:w-48">
                  <Select
                    data-testid="filter-select"
                    onChange={(e) => handleStatusFilter(e.target.value)}
                    aria-label="Filtrer par statut"
                  >
                    <option value="">Tous les statuts</option>
                    <option value="pending">En attente</option>
                    <option value="in_transit">En transit</option>
                    <option value="delivered">Livré</option>
                  </Select>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <DataTable
              data={paginatedDeliveries}
              columns={columns}
              loading={loading}
              sortConfig={sortConfig}
              onSort={handleSort}
              emptyState={{
                icon: '🚚',
                title: 'Aucune livraison',
                description: 'Créez votre première livraison pour commencer',
                action: { label: 'Créer une livraison', onClick: () => console.log('Créer livraison') },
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
