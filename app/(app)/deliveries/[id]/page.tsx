'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PageLayout from '../../components/PageLayout';
import { MetricsGrid, Select } from '../../components';
import useDeliveryNotifications from '../../hooks/useDeliveryNotifications';

type DeliveryItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  stockStatus: 'in_stock' | 'out_of_stock';
};

type DeliveryDetails = {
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
  items: DeliveryItem[];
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

export default function DeliveryDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { updateDeliveryStatus } = useDeliveryNotifications();
  const [delivery, setDelivery] = useState<DeliveryDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Mock data - en réalité, ceci viendrait d'une API
  useEffect(() => {
    const mockDelivery: DeliveryDetails = {
      id: params.id as string,
      reference: 'LIV-2025-0101-001',
      status: 'in_transit',
      priority: 'high',
      clientName: 'Acme Corp',
      clientEmail: 'contact@acme.com',
      address: {
        street: '123 Rue de la Paix',
        city: 'Paris',
        postalCode: '75001',
        country: 'France',
      },
      items: [
        {
          id: 'item_1',
          productName: 'Ordinateur portable Dell XPS 13',
          quantity: 2,
          unitPrice: 1299.99,
          totalPrice: 2599.98,
          stockStatus: 'in_stock',
        },
        {
          id: 'item_2',
          productName: 'Souris sans fil Logitech',
          quantity: 4,
          unitPrice: 29.99,
          totalPrice: 119.96,
          stockStatus: 'out_of_stock',
        },
        {
          id: 'item_3',
          productName: 'Clavier mécanique Razer',
          quantity: 1,
          unitPrice: 149.99,
          totalPrice: 149.99,
          stockStatus: 'in_stock',
        },
      ],
      totalAmount: 2869.93,
      currency: 'EUR',
      notes: 'Livraison urgente - Client VIP. Appeler avant livraison.',
      createdAt: '2025-01-15T10:30:00Z',
      updatedAt: '2025-01-15T14:45:00Z',
      invoiceId: 'in_001',
      invoiceNumber: 'INV-2025-001',
      estimatedDelivery: '2025-01-20T17:00:00Z',
      trackingNumber: 'TRK123456789',
    };

    setDelivery(mockDelivery);
    setLoading(false);
  }, [params.id]);

  const handleStatusChange = async (newStatus: 'pending' | 'in_transit' | 'delivered') => {
    if (!delivery) return;

    setSaving(true);
    try {
      await updateDeliveryStatus(delivery.id, newStatus);
      setDelivery(prev =>
        prev ? { ...prev, status: newStatus, updatedAt: new Date().toISOString() } : null
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleStockStatusChange = (itemId: string, newStatus: 'in_stock' | 'out_of_stock') => {
    if (!delivery) return;

    setDelivery(prev =>
      prev
        ? {
            ...prev,
            items: prev.items.map(item =>
              item.id === itemId ? { ...item, stockStatus: newStatus } : item
            ),
          }
        : null
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30';
      case 'in_transit':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      case 'delivered':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/30';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'in_transit':
        return 'En transit';
      case 'delivered':
        return 'Livré';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      case 'normal':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30';
      case 'low':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/30';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Élevée';
      case 'normal':
        return 'Normale';
      case 'low':
        return 'Faible';
      default:
        return priority;
    }
  };

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'out_of_stock':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default:
        return 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900/30';
    }
  };

  const getStockStatusLabel = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'En stock';
      case 'out_of_stock':
        return 'Rupture';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <PageLayout title="Chargement..." description="Récupération des détails de la livraison">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
          <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      </PageLayout>
    );
  }

  if (!delivery) {
    return (
      <PageLayout title="Livraison introuvable" description="La livraison demandée n'existe pas">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
            Livraison introuvable
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            La livraison que vous recherchez n'existe pas ou a été supprimée.
          </p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            ← Retour
          </button>
        </div>
      </PageLayout>
    );
  }

  const metrics = [
    {
      title: 'Montant total',
      value: `${delivery.totalAmount.toFixed(2)} ${delivery.currency}`,
      icon: '💰',
      color: 'green' as const,
    },
    {
      title: 'Articles',
      value: delivery.items.length.toString(),
      icon: '📦',
      color: 'blue' as const,
    },
    {
      title: 'En stock',
      value: delivery.items.filter(item => item.stockStatus === 'in_stock').length.toString(),
      icon: '✅',
      color: 'green' as const,
    },
    {
      title: 'Rupture',
      value: delivery.items.filter(item => item.stockStatus === 'out_of_stock').length.toString(),
      icon: '❌',
      color: 'red' as const,
    },
  ];

  return (
    <PageLayout
      title={`Livraison ${delivery.reference}`}
      description={`Détails de la livraison pour ${delivery.clientName}`}
      backButton={{
        label: 'Retour aux livraisons',
        onClick: () => router.push('/deliveries'),
      }}
    >
      {/* Métriques */}
      <section className="mb-8">
        <MetricsGrid metrics={metrics} columns={4} />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Statut et actions */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <span
                  className={`px-3 py-2 rounded-full text-sm font-medium ${getStatusColor(delivery.status)}`}
                >
                  {getStatusLabel(delivery.status)}
                </span>
                <span
                  className={`px-3 py-2 rounded-full text-sm font-medium ${getPriorityColor(delivery.priority)}`}
                >
                  {getPriorityLabel(delivery.priority)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Select
                  value={delivery.status}
                  onChange={e => handleStatusChange(e.target.value as any)}
                  disabled={saving}
                >
                  <option value="pending">En attente</option>
                  <option value="in_transit">En transit</option>
                  <option value="delivered">Livré</option>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Référence
                </h3>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {delivery.reference}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Client
                </h3>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {delivery.clientName}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Email
                </h3>
                <p className="text-slate-900 dark:text-white">{delivery.clientEmail}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Créée le
                </h3>
                <p className="text-slate-900 dark:text-white">{formatDate(delivery.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Adresse de livraison */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📍</span>Adresse de livraison
            </h3>
            <div className="space-y-2">
              <p className="text-slate-900 dark:text-white">{delivery.address.street}</p>
              <p className="text-slate-900 dark:text-white">
                {delivery.address.postalCode} {delivery.address.city}
              </p>
              <p className="text-slate-900 dark:text-white">{delivery.address.country}</p>
            </div>
          </div>

          {/* Articles */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <span>📦</span>Articles ({delivery.items.length})
            </h3>
            <div className="space-y-4">
              {delivery.items.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 dark:text-white">
                      {item.productName}
                    </h4>
                    <div className="flex items-center gap-4 mt-2 text-sm text-slate-600 dark:text-slate-400">
                      <span>Quantité: {item.quantity}</span>
                      <span>
                        Prix unitaire: {item.unitPrice.toFixed(2)} {delivery.currency}
                      </span>
                      <span className="font-medium">
                        Total: {item.totalPrice.toFixed(2)} {delivery.currency}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getStockStatusColor(item.stockStatus)}`}
                    >
                      {getStockStatusLabel(item.stockStatus)}
                    </span>
                    <Select
                      value={item.stockStatus}
                      onChange={e => handleStockStatusChange(item.id, e.target.value as any)}
                      selectClassName="text-xs px-2 py-1"
                    >
                      <option value="in_stock">En stock</option>
                      <option value="out_of_stock">Rupture</option>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Informations secondaires */}
        <div className="space-y-6">
          {/* Informations de suivi */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <span>🚚</span>Suivi
            </h3>
            <div className="space-y-3">
              {delivery.trackingNumber && (
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Numéro de suivi
                  </h4>
                  <p className="text-slate-900 dark:text-white font-mono">
                    {delivery.trackingNumber}
                  </p>
                </div>
              )}
              {delivery.estimatedDelivery && (
                <div>
                  <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Livraison estimée
                  </h4>
                  <p className="text-slate-900 dark:text-white">
                    {formatDate(delivery.estimatedDelivery)}
                  </p>
                </div>
              )}
              <div>
                <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Dernière mise à jour
                </h4>
                <p className="text-slate-900 dark:text-white">{formatDate(delivery.updatedAt)}</p>
              </div>
            </div>
          </div>

          {/* Facture associée */}
          {delivery.invoiceNumber && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span>🧾</span>Facture
              </h3>
              <div className="space-y-2">
                <p className="text-slate-900 dark:text-white font-medium">
                  {delivery.invoiceNumber}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Montant: {delivery.totalAmount.toFixed(2)} {delivery.currency}
                </p>
                <button
                  onClick={() => router.push(`/stripe/invoices/${delivery.invoiceId}`)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium"
                >
                  Voir la facture →
                </button>
              </div>
            </div>
          )}

          {/* Notes */}
          {delivery.notes && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span>📝</span>Notes
              </h3>
              <p className="text-slate-900 dark:text-white text-sm leading-relaxed">
                {delivery.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
