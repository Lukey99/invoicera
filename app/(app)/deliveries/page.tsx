'use client';
import { useState, useEffect, useMemo } from 'react';
import StatusPill from '../components/StatusPill';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';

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
  const [statusFilter, setStatusFilter] = useState('');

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

  const filteredDeliveries = useMemo(
    () => deliveries.filter(d => !statusFilter || d.status === statusFilter),
    [deliveries, statusFilter]
  );

  const updateStatus = async (id: string, status: string) => {
    setDeliveries(prev =>
      prev.map(d => (d.id === id ? { ...d, status, updatedAt: new Date().toISOString() } : d))
    );
  };

  const columns = useMemo(
    () => [
      {
        key: 'delivery',
        label: 'Livraison',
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
        render: (delivery: Delivery) => <StatusPill status={delivery.status} />,
      },
      {
        key: 'invoice',
        label: 'Facture',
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
        width: 'w-24',
        render: (delivery: Delivery) => (
          <div className="flex items-center justify-center gap-2">
            <select
              aria-label={`Changer statut ${delivery.reference}`}
              className="h-8 px-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
              value={delivery.status}
              onChange={e => updateStatus(delivery.id, e.target.value)}
            >
              <option value="pending">⏳</option>
              <option value="in_transit">🚚</option>
              <option value="delivered">✅</option>
            </select>
            <a
              href={`/deliveries/${delivery.id}`}
              className="inline-flex items-center justify-center w-8 h-8 text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all"
              title="Voir détails"
              aria-label="Voir détails de la livraison"
            >
              👁️
            </a>
          </div>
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
      filters={[
        {
          label: 'Statut',
          value: statusFilter,
          onChange: setStatusFilter,
          options: [
            { value: '', label: 'Tous les statuts' },
            { value: 'pending', label: 'En attente' },
            { value: 'in_transit', label: 'En transit' },
            { value: 'delivered', label: 'Livré' },
          ],
        },
      ]}
    >
      <DataTable
        data={filteredDeliveries}
        columns={columns}
        loading={loading}
        emptyState={{
          icon: '🚚',
          title: 'Aucune livraison',
          description: 'Créez votre première livraison pour commencer',
          action: { label: 'Créer une livraison', onClick: () => console.log('Créer livraison') },
        }}
      />
    </PageLayout>
  );
}
