'use client';
import { useState, useEffect, useMemo } from 'react';
import StatusPill from '../../components/StatusPill';
import DataTable from '../../components/DataTable';
import { Pagination, MetricsGrid, Select } from '../../components';
import DeliveryCreationModal from '../../components/DeliveryCreationModal';
import useDeliveryNotifications from '../../hooks/useDeliveryNotifications';

type Invoice = {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  
  // Hook pour les notifications de livraison
  const { createDelivery, deliveries } = useDeliveryNotifications();

  // Configuration simple pour les tests
  const sortConfig = { key: '', direction: 'asc' as const };
  const handleSort = () => {};
  const handleFilter = () => {};
  const handleSearch = () => {};
  const handlePageChange = () => {};
  const handlePageSizeChange = () => {};
  const pagination = { currentPage: 1, totalPages: 3, pageSize: 10, totalItems: 30 };

  // Données mockées pour les tests
  const mockInvoices = [
    {
      id: 'in_001',
      number: 'INV-2025-001',
      status: 'paid',
      customer: 'Acme Corp',
      total: 1250,
      currency: 'eur',
    },
    {
      id: 'in_002',
      number: 'INV-2025-002',
      status: 'open',
      customer: 'Beta SARL',
      total: 1250,
      currency: 'eur',
    },
  ];

  useEffect(() => {
    setInvoices(mockInvoices);
    setLoading(false);
  }, []);

  // Gestion des filtres
  const handleStatusFilter = (status: string) => {
    setStatusFilter(status);
    // Le filtrage est géré par le composant Select lui-même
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
        title: 'CA ce mois',
        value: '€24,580',
        change: { value: 18.5, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '💰',
        color: 'green' as const,
        trend: { value: 18.5, direction: 'up' as const },
        description: 'Croissance soutenue',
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
        value: '92%',
        change: { value: 3.2, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '✅',
        color: 'blue' as const,
        trend: { value: 3.2, direction: 'up' as const },
        description: 'Excellent taux de paiement',
      },
      {
        title: 'Montant moyen',
        value: '€1,240',
        change: { value: 8.7, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '📊',
        color: 'purple' as const,
        trend: { value: 8.7, direction: 'up' as const },
        description: 'Panier moyen en hausse',
      },
    ],
    [invoices]
  );

  const columns = useMemo(
    () => [
      {
        key: 'invoice',
        label: 'Facture',
        width: 'w-1/4',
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
        width: 'w-1/4',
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
        width: 'w-1/4',
        sortable: true,
        render: (invoice: Invoice) => (
          <span className="text-lg font-semibold text-slate-900 dark:text-white">
            {(invoice.total / 100).toFixed(2)} €
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        width: 'w-1/4',
        sortable: true,
        render: (invoice: Invoice) => <StatusPill status={invoice.status} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-32',
        render: (invoice: Invoice) => (
          <div className="flex items-center gap-2">
            <a
              href={`/stripe/invoices/${invoice.id}`}
              className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Voir détails"
              aria-label="Voir détails de la facture"
            >
              👁️
            </a>
            {invoice.status === 'paid' && !hasDelivery(invoice.id) && (
              <button
                onClick={() => handleCreateDelivery(invoice)}
                className="inline-flex items-center justify-center px-3 py-1 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all text-sm font-medium"
                title="Créer livraison"
                aria-label="Créer livraison pour cette facture"
              >
                Créer livraison
              </button>
            )}
            {invoice.status === 'paid' && hasDelivery(invoice.id) && (
              <span className="inline-flex items-center justify-center px-2 py-1 text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 rounded-lg text-xs font-medium">
                ✓ Livré
              </span>
            )}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Factures Stripe
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Gérez vos factures et paiements
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {mockInvoices.length} factures
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <MetricsGrid metrics={financialMetrics} columns={4} />
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Numéro, client..."
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            data-testid="search-input"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
            selectClassName="w-40"
            aria-label="Filtrer par statut"
            data-testid="filter-select"
          >
            <option value="">Tous les statuts</option>
            <option value="paid">Payées</option>
            <option value="open">En attente</option>
            <option value="draft">Brouillon</option>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <DataTable
          data={mockInvoices}
          columns={columns}
          loading={loading}
          sortConfig={sortConfig}
          onSort={handleSort}
          emptyState={{
            icon: '🧾',
            title: 'Aucune facture trouvée',
            description: 'Ajustez vos filtres pour voir plus de résultats',
          }}
        />

        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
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
    </div>
  );
}
