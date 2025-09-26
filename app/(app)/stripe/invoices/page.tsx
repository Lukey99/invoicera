'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../../components/PageLayout';
import StatusPill from '../../components/StatusPill';
import DataTable from '../../components/DataTable';
import { Pagination, MetricsGrid, Select } from '../../components';
import DeliveryCreationModal from '../../components/DeliveryCreationModal';
import useDeliveryNotifications from '../../hooks/useDeliveryNotifications';
import { useTableWithViews } from '../../hooks/useTableWithViews';
import { TableViewConfig } from '../../components/types/tableView';

type Invoice = {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
  createdAt?: string;
  paidAt?: string | null;
  deliveryId?: string | null;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Hook pour les notifications de livraison
  const { createDelivery, deliveries } = useDeliveryNotifications();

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
    views,
    loadView,
    saveCurrentView,
  } = useTableWithViews({
    data: invoices,
    tableId: 'invoices',
    searchableFields: ['number', 'id', 'customer'],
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
          name: 'Toutes les factures',
          description: 'Vue complète de toutes les factures Stripe',
          tableId: 'invoices',
          isDefault: true,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: defaultViewConfig,
        },
        {
          id: 'view_paid',
          name: 'Factures payées',
          description: 'Factures payées et prêtes pour livraison',
          tableId: 'invoices',
          isDefault: false,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: {
            ...defaultViewConfig,
            filters: [{ key: 'status', value: 'paid', operator: 'equals' }],
          },
        },
        {
          id: 'view_pending',
          name: 'En attente de paiement',
          description: 'Factures en attente de paiement',
          tableId: 'invoices',
          isDefault: false,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: {
            ...defaultViewConfig,
            filters: [{ key: 'status', value: 'open', operator: 'equals' }],
          },
        },
        {
          id: 'view_without_delivery',
          name: 'Sans livraison',
          description: 'Factures payées sans ticket de livraison',
          tableId: 'invoices',
          isDefault: false,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: {
            ...defaultViewConfig,
            filters: [
              { key: 'status', value: 'paid', operator: 'equals' },
              { key: 'deliveryId', value: '', operator: 'equals' }
            ],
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
        tableId: 'invoices',
        isDefault: false,
        isPublic: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        config: { ...defaultViewConfig, ...config },
      };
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

  useEffect(() => {
    setInvoices(mockInvoices);
    setLoading(false);
  }, []);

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
        description: 'Chiffre d\'affaires total',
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
        value: invoices.filter(i => i.status === 'paid' && !i.deliveryId).length,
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
            {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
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
            {invoice.paidAt ? new Date(invoice.paidAt).toLocaleDateString('fr-FR') : '—'}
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
      views={views}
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
            icon: '🧾',
            title: 'Aucune facture trouvée',
            description: 'Ajustez vos filtres pour voir plus de factures',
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
}
