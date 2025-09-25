'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PageLayout from '../../../components/PageLayout';
import { MetricsGrid, Select, BackButton } from '../../../components';
import StatusPill from '../../../components/StatusPill';
import { useToast } from '../../../hooks/useToast';

type Invoice = {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
  createdAt: string;
  dueDate?: string;
  paidAt?: string;
  description?: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  customerInfo: {
    name: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentInfo: {
    method: string;
    transactionId?: string;
    last4?: string;
  };
};

export default function InvoiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    // Simuler le chargement des données
    const mockInvoice: Invoice = {
      id: params.id as string,
      number: 'INV-2025-001',
      status: 'paid',
      customer: 'Acme Corp',
      total: 125000, // en centimes
      currency: 'eur',
      createdAt: '2025-01-15T10:30:00Z',
      dueDate: '2025-02-15T23:59:59Z',
      paidAt: '2025-01-20T14:22:00Z',
      description: 'Services de développement web et maintenance',
      items: [
        {
          id: 'item_1',
          description: 'Développement site web e-commerce',
          quantity: 40,
          unitPrice: 2500, // 25€ en centimes
          total: 100000, // 1000€ en centimes
        },
        {
          id: 'item_2',
          description: 'Intégration API Stripe',
          quantity: 8,
          unitPrice: 1500, // 15€ en centimes
          total: 12000, // 120€ en centimes
        },
        {
          id: 'item_3',
          description: 'Maintenance mensuelle',
          quantity: 1,
          unitPrice: 13000, // 130€ en centimes
          total: 13000, // 130€ en centimes
        },
      ],
      customerInfo: {
        name: 'Acme Corp',
        email: 'contact@acme.com',
        address: '123 Rue de la Paix',
        city: 'Paris',
        postalCode: '75001',
        country: 'France',
      },
      paymentInfo: {
        method: 'card',
        transactionId: 'txn_1234567890',
        last4: '4242',
      },
    };

    setInvoice(mockInvoice);
    setLoading(false);
  }, [params.id]);

  const handleStatusChange = (newStatus: string) => {
    if (invoice) {
      setInvoice({ ...invoice, status: newStatus });
      showToast('Statut de la facture mis à jour', 'success');
    }
  };

  const handleBack = () => {
    router.push('/stripe/invoices');
  };

  const formatCurrency = (amount: number) => {
    return (amount / 100).toFixed(2) + ' €';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <PageLayout
        title="Chargement..."
        description="Récupération des détails de la facture"
        backButton={{ label: 'Retour aux factures', onClick: handleBack }}
      >
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </PageLayout>
    );
  }

  if (!invoice) {
    return (
      <PageLayout
        title="Facture introuvable"
        description="Cette facture n'existe pas ou a été supprimée"
        backButton={{ label: 'Retour aux factures', onClick: handleBack }}
      >
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📄</div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Facture introuvable
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Cette facture n'existe pas ou a été supprimée.
          </p>
        </div>
      </PageLayout>
    );
  }

  // Métriques de la facture
  const invoiceMetrics = [
    {
      title: 'Montant total',
      value: formatCurrency(invoice.total),
      change: { value: 0, type: 'neutral' as const, period: '' },
      icon: '💰',
      color: 'green' as const,
      trend: { value: 0, direction: 'neutral' as const },
      description: 'Montant de la facture',
    },
    {
      title: 'Statut',
      value:
        invoice.status === 'paid'
          ? 'Payée'
          : invoice.status === 'open'
            ? 'En attente'
            : 'Brouillon',
      change: { value: 0, type: 'neutral' as const, period: '' },
      icon: invoice.status === 'paid' ? '✅' : invoice.status === 'open' ? '⏳' : '📝',
      color:
        invoice.status === 'paid'
          ? ('green' as const)
          : invoice.status === 'open'
            ? ('orange' as const)
            : ('gray' as const),
      trend: { value: 0, direction: 'neutral' as const },
      description: 'État actuel',
    },
    {
      title: 'Date de création',
      value: formatDate(invoice.createdAt),
      change: { value: 0, type: 'neutral' as const, period: '' },
      icon: '📅',
      color: 'blue' as const,
      trend: { value: 0, direction: 'neutral' as const },
      description: "Date d'émission",
    },
    {
      title: 'Échéance',
      value: invoice.dueDate ? formatDate(invoice.dueDate) : 'N/A',
      change: { value: 0, type: 'neutral' as const, period: '' },
      icon: '⏰',
      color: 'purple' as const,
      trend: { value: 0, direction: 'neutral' as const },
      description: 'Date limite de paiement',
    },
  ];

  return (
    <PageLayout
      title={`Facture ${invoice.number}`}
      description={`Détails de la facture pour ${invoice.customer}`}
      backButton={{ label: 'Retour aux factures', onClick: handleBack }}
    >
      {/* Métriques de la facture */}
      <div className="mb-6">
        <MetricsGrid metrics={invoiceMetrics} columns={4} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Détails de la facture */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Détails de la facture
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-500 dark:text-slate-400">Statut:</span>
                <StatusPill status={invoice.status} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Numéro de facture
                </label>
                <p className="text-slate-900 dark:text-white font-mono">{invoice.number}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Date de création
                </label>
                <p className="text-slate-900 dark:text-white">{formatDate(invoice.createdAt)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Date d'échéance
                </label>
                <p className="text-slate-900 dark:text-white">
                  {invoice.dueDate ? formatDate(invoice.dueDate) : 'Non définie'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Date de paiement
                </label>
                <p className="text-slate-900 dark:text-white">
                  {invoice.paidAt ? formatDate(invoice.paidAt) : 'Non payée'}
                </p>
              </div>
            </div>

            {invoice.description && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <p className="text-slate-900 dark:text-white">{invoice.description}</p>
              </div>
            )}
          </div>

          {/* Articles de la facture */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">Articles</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Description
                    </th>
                    <th className="text-center py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Quantité
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Prix unitaire
                    </th>
                    <th className="text-right py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map(item => (
                    <tr key={item.id} className="border-b border-slate-100 dark:border-slate-700">
                      <td className="py-3 px-4 text-slate-900 dark:text-white">
                        {item.description}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-900 dark:text-white">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-900 dark:text-white">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 dark:text-white">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 dark:border-slate-600">
                    <td
                      colSpan={3}
                      className="py-3 px-4 text-right font-semibold text-slate-900 dark:text-white"
                    >
                      Total
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-lg text-slate-900 dark:text-white">
                      {formatCurrency(invoice.total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Informations client et paiement */}
        <div className="space-y-6">
          {/* Informations client */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Client</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nom
                </label>
                <p className="text-slate-900 dark:text-white">{invoice.customerInfo.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email
                </label>
                <p className="text-slate-900 dark:text-white">{invoice.customerInfo.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Adresse
                </label>
                <p className="text-slate-900 dark:text-white">
                  {invoice.customerInfo.address}
                  <br />
                  {invoice.customerInfo.postalCode} {invoice.customerInfo.city}
                  <br />
                  {invoice.customerInfo.country}
                </p>
              </div>
            </div>
          </div>

          {/* Informations de paiement */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Paiement</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Méthode
                </label>
                <p className="text-slate-900 dark:text-white capitalize">
                  {invoice.paymentInfo.method === 'card'
                    ? 'Carte bancaire'
                    : invoice.paymentInfo.method}
                </p>
              </div>
              {invoice.paymentInfo.transactionId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Transaction ID
                  </label>
                  <p className="text-slate-900 dark:text-white font-mono text-sm">
                    {invoice.paymentInfo.transactionId}
                  </p>
                </div>
              )}
              {invoice.paymentInfo.last4 && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Derniers 4 chiffres
                  </label>
                  <p className="text-slate-900 dark:text-white font-mono">
                    •••• {invoice.paymentInfo.last4}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Actions</h2>
            <div className="space-y-3">
              <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                Télécharger PDF
              </button>
              <button className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                Envoyer par email
              </button>
              <button className="w-full px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors">
                Dupliquer
              </button>
              {invoice.status !== 'paid' && (
                <button className="w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
                  Marquer comme payée
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
