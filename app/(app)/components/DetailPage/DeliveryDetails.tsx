import React from 'react';
import { DetailCard, InfoGrid, ActionButton, ItemsTable } from './';
import { Select } from '../';

interface DeliveryDetailsProps {
  delivery: {
    id: string;
    reference: string;
    status: 'pending' | 'in_transit' | 'delivered';
    priority: 'low' | 'normal' | 'high';
    clientName: string;
    clientEmail: string;
    address: {
      street: string;
      city: string;
      postalCode: string;
      country: string;
    };
    items: Array<{
      id: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      stockStatus: 'in_stock' | 'out_of_stock';
    }>;
    totalAmount: number;
    currency: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    invoiceId?: string;
    invoiceNumber?: string;
    estimatedDelivery?: string;
    trackingNumber?: string;
  };
  onStatusChange: (newStatus: 'pending' | 'in_transit' | 'delivered') => void;
  onStockStatusChange: (itemId: string, newStatus: 'in_stock' | 'out_of_stock') => void;
  onViewInvoice: (invoiceId: string) => void;
  formatDate: (dateString: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
  getPriorityColor: (priority: string) => string;
  getPriorityLabel: (priority: string) => string;
  getStockStatusColor: (status: string) => string;
  getStockStatusLabel: (status: string) => string;
  saving?: boolean;
}

export default function DeliveryDetails({
  delivery,
  onStatusChange,
  onStockStatusChange,
  onViewInvoice,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  getStockStatusColor,
  getStockStatusLabel,
  saving = false,
}: DeliveryDetailsProps) {
  const statusFields = [
    {
      label: 'Référence',
      value: <span className="font-bold">{delivery.reference}</span>,
    },
    {
      label: 'Client',
      value: <span className="font-bold">{delivery.clientName}</span>,
    },
    {
      label: 'Email',
      value: delivery.clientEmail,
    },
    {
      label: 'Créée le',
      value: formatDate(delivery.createdAt),
    },
  ];

  const addressFields = [
    {
      label: 'Adresse complète',
      value: (
        <div>
          <div className="font-medium">{delivery.address.street}</div>
          <div>
            {delivery.address.postalCode} {delivery.address.city}
          </div>
          <div>{delivery.address.country}</div>
        </div>
      ),
    },
  ];

  const trackingFields = [
    ...(delivery.trackingNumber
      ? [
          {
            label: 'Numéro de suivi',
            value: <span className="font-mono">{delivery.trackingNumber}</span>,
          },
        ]
      : []),
    ...(delivery.estimatedDelivery
      ? [
          {
            label: 'Livraison estimée',
            value: formatDate(delivery.estimatedDelivery),
          },
        ]
      : []),
    {
      label: 'Dernière mise à jour',
      value: formatDate(delivery.updatedAt),
    },
  ];

  const invoiceFields = delivery.invoiceNumber
    ? [
        {
          label: 'Facture',
          value: (
            <div>
              <div className="font-bold text-xl">{delivery.invoiceNumber}</div>
              <div className="text-slate-600 dark:text-slate-400 text-lg">
                Montant: {delivery.totalAmount.toFixed(2)} {delivery.currency}
              </div>
              <button
                onClick={() => onViewInvoice(delivery.invoiceId!)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl hover:scale-105 mt-2"
              >
                Voir la facture →
              </button>
            </div>
          ),
        },
      ]
    : [];

  const notesFields = delivery.notes
    ? [
        {
          label: 'Notes',
          value: <div className="text-lg leading-relaxed">{delivery.notes}</div>,
        },
      ]
    : [];

  const tableColumns = [
    {
      key: 'productName',
      label: 'Produit',
      width: 'w-1/2',
      render: (value: string, item: any) => (
        <div>
          <div className="font-bold text-lg mb-2">{value}</div>
          <div className="flex items-center gap-6 text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold text-sm flex items-center justify-center">
                {item.quantity}
              </span>
              Quantité
            </span>
            <span>
              Prix unitaire: {item.unitPrice.toFixed(2)} {delivery.currency}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              Total: {item.totalPrice.toFixed(2)} {delivery.currency}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'stockStatus',
      label: 'Statut stock',
      width: 'w-1/2',
      align: 'right' as const,
      render: (value: string, item: any) => (
        <div className="flex items-center gap-4">
          <span
            className={`px-3 py-2 rounded-full text-sm font-bold ${getStockStatusColor(value)}`}
          >
            {getStockStatusLabel(value)}
          </span>
          <Select
            value={value}
            onChange={e => onStockStatusChange(item.id, e.target.value as any)}
            selectClassName="text-sm px-3 py-2"
          >
            <option value="in_stock">En stock</option>
            <option value="out_of_stock">Rupture</option>
          </Select>
        </div>
      ),
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Informations principales */}
      <div className="lg:col-span-2 space-y-8">
        {/* Statut et actions */}
        <DetailCard
          title="Statut et Actions"
          icon="⚡"
          topBarColor="from-blue-500 via-purple-500 to-pink-500"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Select
                value={delivery.status}
                onChange={e => onStatusChange(e.target.value as any)}
                disabled={saving}
              >
                <option value="pending">En attente</option>
                <option value="in_transit">En transit</option>
                <option value="delivered">Livré</option>
              </Select>
            </div>
          </div>

          <InfoGrid fields={statusFields} columns={2} />
        </DetailCard>

        {/* Adresse de livraison */}
        <DetailCard
          title="Adresse de livraison"
          icon="📍"
          topBarColor="from-green-500 via-emerald-500 to-teal-500"
        >
          <div className="p-6 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800">
            <InfoGrid fields={addressFields} columns={1} />
          </div>
        </DetailCard>

        {/* Articles */}
        <ItemsTable
          title={`Articles (${delivery.items.length})`}
          icon="📦"
          columns={tableColumns}
          items={delivery.items}
          topBarColor="from-purple-500 via-pink-500 to-rose-500"
        />
      </div>

      {/* Informations secondaires */}
      <div className="space-y-8">
        {/* Informations de suivi */}
        <DetailCard
          title="Suivi"
          icon="🚚"
          topBarColor="from-blue-500 via-indigo-500 to-purple-500"
        >
          <InfoGrid fields={trackingFields} columns={1} />
        </DetailCard>

        {/* Facture associée */}
        {delivery.invoiceNumber && (
          <DetailCard
            title="Facture"
            icon="🧾"
            topBarColor="from-emerald-500 via-green-500 to-teal-500"
          >
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border border-emerald-200 dark:border-emerald-800">
              <InfoGrid fields={invoiceFields} columns={1} />
            </div>
          </DetailCard>
        )}

        {/* Notes */}
        {delivery.notes && (
          <DetailCard
            title="Notes"
            icon="📝"
            topBarColor="from-orange-500 via-amber-500 to-yellow-500"
          >
            <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-200 dark:border-orange-800">
              <InfoGrid fields={notesFields} columns={1} />
            </div>
          </DetailCard>
        )}
      </div>
    </div>
  );
}
