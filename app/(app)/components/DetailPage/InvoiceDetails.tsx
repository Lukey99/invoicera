import React from 'react';
import { DetailCard, InfoGrid, ActionButton, ItemsTable } from './';
import StatusPill from '../StatusPill';

interface InvoiceDetailsProps {
  invoice: {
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
  onStatusChange: (newStatus: string) => void;
  onDownloadPDF: () => void;
  onSendEmail: () => void;
  onDuplicate: () => void;
  onMarkAsPaid: () => void;
  formatCurrency: (amount: number) => string;
  formatDate: (dateString: string) => string;
}

export default function InvoiceDetails({
  invoice,
  onStatusChange,
  onDownloadPDF,
  onSendEmail,
  onDuplicate,
  onMarkAsPaid,
  formatCurrency,
  formatDate,
}: InvoiceDetailsProps) {
  const invoiceFields = [
    {
      label: 'Numéro de facture',
      value: <span className="font-mono">{invoice.number}</span>,
    },
    {
      label: 'Date de création',
      value: formatDate(invoice.createdAt),
    },
    {
      label: "Date d'échéance",
      value: invoice.dueDate ? formatDate(invoice.dueDate) : 'Non définie',
    },
    {
      label: 'Date de paiement',
      value: invoice.paidAt ? formatDate(invoice.paidAt) : 'Non payée',
    },
  ];

  const customerFields = [
    {
      label: 'Nom',
      value: <span className="font-medium">{invoice.customerInfo.name}</span>,
    },
    {
      label: 'Email',
      value: invoice.customerInfo.email,
    },
    {
      label: 'Adresse',
      value: (
        <div>
          {invoice.customerInfo.address}
          <br />
          {invoice.customerInfo.postalCode} {invoice.customerInfo.city}
          <br />
          {invoice.customerInfo.country}
        </div>
      ),
    },
  ];

  const paymentFields = [
    {
      label: 'Méthode',
      value: invoice.paymentInfo.method === 'card' ? 'Carte bancaire' : invoice.paymentInfo.method,
    },
    ...(invoice.paymentInfo.transactionId
      ? [
          {
            label: 'Transaction ID',
            value: <span className="font-mono">{invoice.paymentInfo.transactionId}</span>,
          },
        ]
      : []),
    ...(invoice.paymentInfo.last4
      ? [
          {
            label: 'Derniers 4 chiffres',
            value: <span className="font-mono">•••• {invoice.paymentInfo.last4}</span>,
          },
        ]
      : []),
  ];

  const tableColumns = [
    { key: 'description', label: 'Description', width: 'w-1/2' },
    {
      key: 'quantity',
      label: 'Quantité',
      width: 'w-1/6',
      align: 'center' as const,
      render: (value: number) => (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold">
          {value}
        </span>
      ),
    },
    {
      key: 'unitPrice',
      label: 'Prix unitaire',
      width: 'w-1/6',
      align: 'right' as const,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'total',
      label: 'Total',
      width: 'w-1/6',
      align: 'right' as const,
      render: (value: number) => <span className="font-bold text-lg">{formatCurrency(value)}</span>,
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Informations principales */}
      <div className="lg:col-span-2 space-y-8">
        {/* Détails de la facture */}
        <DetailCard
          title="Détails de la facture"
          icon="📋"
          topBarColor="from-blue-500 via-purple-500 to-pink-500"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500 dark:text-slate-400">Statut:</span>
              <StatusPill status={invoice.status} />
            </div>
          </div>

          <InfoGrid fields={invoiceFields} columns={2} />

          {invoice.description && (
            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Description
              </label>
              <p className="text-slate-900 dark:text-white text-lg leading-relaxed">
                {invoice.description}
              </p>
            </div>
          )}
        </DetailCard>

        {/* Articles de la facture */}
        <ItemsTable
          title="Articles"
          icon="📦"
          columns={tableColumns}
          items={invoice.items}
          topBarColor="from-green-500 via-emerald-500 to-teal-500"
        />
      </div>

      {/* Informations secondaires */}
      <div className="space-y-8">
        {/* Informations client */}
        <DetailCard title="Client" icon="👤" topBarColor="from-purple-500 via-pink-500 to-rose-500">
          <InfoGrid fields={customerFields} columns={1} />
        </DetailCard>

        {/* Informations de paiement */}
        <DetailCard
          title="Paiement"
          icon="💳"
          topBarColor="from-green-500 via-emerald-500 to-teal-500"
        >
          <InfoGrid fields={paymentFields} columns={1} />
        </DetailCard>

        {/* Actions */}
        <DetailCard title="Actions" icon="⚡" topBarColor="from-orange-500 via-red-500 to-pink-500">
          <div className="space-y-4">
            <ActionButton
              icon="📄"
              label="Télécharger PDF"
              onClick={onDownloadPDF}
              variant="primary"
            />
            <ActionButton
              icon="📧"
              label="Envoyer par email"
              onClick={onSendEmail}
              variant="success"
            />
            <ActionButton icon="📋" label="Dupliquer" onClick={onDuplicate} variant="secondary" />
            {invoice.status !== 'paid' && (
              <ActionButton
                icon="✅"
                label="Marquer comme payée"
                onClick={onMarkAsPaid}
                variant="warning"
              />
            )}
          </div>
        </DetailCard>
      </div>
    </div>
  );
}
