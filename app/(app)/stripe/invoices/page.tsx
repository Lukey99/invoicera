'use client';
import { useState, useEffect, useMemo } from 'react';
import StatusPill from '../../components/StatusPill';
import PageLayout from '../../components/PageLayout';
import DataTable from '../../components/DataTable';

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
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const mockInvoices: Invoice[] = [
      {
        id: 'in_001',
        number: 'F-2025-0001',
        status: 'paid',
        customer: 'Acme Corp',
        total: 14400,
        currency: 'eur',
      },
      {
        id: 'in_002',
        number: 'F-2025-0002',
        status: 'open',
        customer: 'Beta SARL',
        total: 6000,
        currency: 'eur',
      },
    ];
    setInvoices(mockInvoices);
    setLoading(false);
  }, []);

  const filteredInvoices = useMemo(
    () =>
      invoices.filter(inv => {
        const okQ =
          !q || inv.number?.toLowerCase().includes(q) || inv.customer?.toLowerCase().includes(q);
        const okStatus = !status || inv.status === status;
        return okQ && okStatus;
      }),
    [invoices, q, status]
  );

  const columns = useMemo(
    () => [
      {
        key: 'invoice',
        label: 'Facture',
        width: 'w-1/4',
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
        render: (invoice: Invoice) => <StatusPill status={invoice.status} />,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-20',
        render: (invoice: Invoice) => (
          <a
            href={`/stripe/invoices/${invoice.id}`}
            className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
            title="Voir détails"
            aria-label="Voir détails de la facture"
          >
            👁️
          </a>
        ),
      },
    ],
    []
  );

  return (
    <PageLayout
      title="Factures Stripe"
      description="Gérez vos factures et paiements"
      stats={{
        label: 'facture' + (filteredInvoices.length > 1 ? 's' : ''),
        value: filteredInvoices.length,
      }}
      search={{ value: q, onChange: setQ, placeholder: 'Numéro, client...', label: 'Rechercher' }}
      filters={[
        {
          label: 'Statut',
          value: status,
          onChange: setStatus,
          options: [
            { value: '', label: 'Tous les statuts' },
            { value: 'open', label: 'Ouvertes' },
            { value: 'paid', label: 'Payées' },
            { value: 'void', label: 'Annulées' },
            { value: 'uncollectible', label: 'Impayables' },
          ],
        },
      ]}
    >
      <DataTable
        data={filteredInvoices}
        columns={columns}
        loading={loading}
        emptyState={{
          icon: '🧾',
          title: 'Aucune facture trouvée',
          description: 'Ajustez vos filtres pour voir plus de résultats',
        }}
      />
    </PageLayout>
  );
}
