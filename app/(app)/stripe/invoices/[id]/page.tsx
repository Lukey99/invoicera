'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PageLayout from '../../../components/PageLayout';
import { BackButton } from '../../../components';
import { HeroSection, MetricsGrid, InvoiceDetails } from '../../../components/DetailPage';
import { useToast } from '../../../hooks/useToast';
import StatusPill from '../../../components/StatusPill';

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
  const { addToast } = useToast();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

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
      addToast('success', 'Statut de la facture mis à jour');
    }
  };

  const handleBack = () => {
    router.push('/stripe/invoices');
  };

  const handleDownloadPDF = () => {
    addToast('info', 'Téléchargement du PDF en cours...');
  };

  const handleSendEmail = () => {
    addToast('info', "Envoi de l'email en cours...");
  };

  const handleDuplicate = () => {
    addToast('info', 'Duplication de la facture...');
  };

  const handleMarkAsPaid = () => {
    if (invoice) {
      setInvoice({ ...invoice, status: 'paid', paidAt: new Date().toISOString() });
      addToast('success', 'Facture marquée comme payée');
    }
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

  // Métriques de la facture avec design époustouflant
  const invoiceMetrics = [
    {
      title: 'Montant total',
      value: formatCurrency(invoice.total),
      icon: '💰',
      gradient: 'from-emerald-500 via-green-500 to-teal-500',
      bgGradient: 'from-emerald-50 via-green-50 to-teal-50',
      darkBgGradient: 'from-emerald-900/20 via-green-900/20 to-teal-900/20',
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
      icon: invoice.status === 'paid' ? '✅' : invoice.status === 'open' ? '⏳' : '📝',
      gradient:
        invoice.status === 'paid'
          ? 'from-green-500 via-emerald-500 to-teal-500'
          : invoice.status === 'open'
            ? 'from-orange-500 via-amber-500 to-yellow-500'
            : 'from-blue-500 via-indigo-500 to-purple-500',
      bgGradient:
        invoice.status === 'paid'
          ? 'from-green-50 via-emerald-50 to-teal-50'
          : invoice.status === 'open'
            ? 'from-orange-50 via-amber-50 to-yellow-50'
            : 'from-blue-50 via-indigo-50 to-purple-50',
      darkBgGradient:
        invoice.status === 'paid'
          ? 'from-green-900/20 via-emerald-900/20 to-teal-900/20'
          : invoice.status === 'open'
            ? 'from-orange-900/20 via-amber-900/20 to-yellow-900/20'
            : 'from-blue-900/20 via-indigo-900/20 to-purple-900/20',
      description: 'État actuel',
    },
    {
      title: 'Date de création',
      value: formatDate(invoice.createdAt),
      icon: '📅',
      gradient: 'from-blue-500 via-indigo-500 to-purple-500',
      bgGradient: 'from-blue-50 via-indigo-50 to-purple-50',
      darkBgGradient: 'from-blue-900/20 via-indigo-900/20 to-purple-900/20',
      description: "Date d'émission",
    },
    {
      title: 'Échéance',
      value: invoice.dueDate ? formatDate(invoice.dueDate) : 'N/A',
      icon: '⏰',
      gradient: 'from-purple-500 via-pink-500 to-rose-500',
      bgGradient: 'from-purple-50 via-pink-50 to-purple-50',
      darkBgGradient: 'from-purple-900/20 via-pink-900/20 to-rose-900/20',
      description: 'Date limite de paiement',
    },
  ];

  return (
    <PageLayout
      title={`Facture ${invoice.number}`}
      description={`Détails de la facture pour ${invoice.customer}`}
      backButton={{ label: 'Retour aux factures', onClick: handleBack }}
    >
      {/* Hero Section avec métriques */}
      <HeroSection
        icon="🧾"
        title={invoice.number || ''}
        subtitle={invoice.customer}
        amount={formatCurrency(invoice.total)}
        amountLabel="Montant total"
        badges={<StatusPill status={invoice.status} />}
      />

      {/* Métriques */}
      <MetricsGrid metrics={invoiceMetrics} columns={4} className="mb-12" />

      {/* Détails de la facture */}
      <InvoiceDetails
        invoice={invoice}
        onStatusChange={handleStatusChange}
        onDownloadPDF={handleDownloadPDF}
        onSendEmail={handleSendEmail}
        onDuplicate={handleDuplicate}
        onMarkAsPaid={handleMarkAsPaid}
        formatCurrency={formatCurrency}
        formatDate={formatDate}
      />
    </PageLayout>
  );
}
