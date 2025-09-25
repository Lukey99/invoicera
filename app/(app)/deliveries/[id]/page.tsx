'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PageLayout from '../../components/PageLayout';
import { BackButton } from '../../components';
import { HeroSection, MetricsGrid, DeliveryDetails } from '../../components/DetailPage';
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

  const handleViewInvoice = (invoiceId: string) => {
    router.push(`/stripe/invoices/${invoiceId}`);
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
      gradient: 'from-emerald-500 via-green-500 to-teal-500',
      bgGradient: 'from-emerald-50 via-green-50 to-teal-50',
      darkBgGradient: 'from-emerald-900/20 via-green-900/20 to-teal-900/20',
    },
    {
      title: 'Articles',
      value: delivery.items.length.toString(),
      icon: '📦',
      gradient: 'from-blue-500 via-indigo-500 to-purple-500',
      bgGradient: 'from-blue-50 via-indigo-50 to-purple-50',
      darkBgGradient: 'from-blue-900/20 via-indigo-900/20 to-purple-900/20',
    },
    {
      title: 'En stock',
      value: delivery.items.filter(item => item.stockStatus === 'in_stock').length.toString(),
      icon: '✅',
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      bgGradient: 'from-green-50 via-emerald-50 to-teal-50',
      darkBgGradient: 'from-green-900/20 via-emerald-900/20 to-teal-900/20',
    },
    {
      title: 'Rupture',
      value: delivery.items.filter(item => item.stockStatus === 'out_of_stock').length.toString(),
      icon: '❌',
      gradient: 'from-red-500 via-rose-500 to-pink-500',
      bgGradient: 'from-red-50 via-rose-50 to-pink-50',
      darkBgGradient: 'from-red-900/20 via-rose-900/20 to-pink-900/20',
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
      {/* Hero Section avec métriques */}
      <HeroSection
        icon="🚚"
        title={delivery.reference}
        subtitle={delivery.clientName}
        amount={`${delivery.totalAmount.toFixed(2)} ${delivery.currency}`}
        amountLabel="Montant total"
        badges={
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(delivery.status)}`}
            >
              {getStatusLabel(delivery.status)}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityColor(delivery.priority)}`}
            >
              {getPriorityLabel(delivery.priority)}
            </span>
          </div>
        }
      />

      {/* Métriques */}
      <MetricsGrid metrics={metrics} columns={4} className="mb-12" />

      {/* Détails de la livraison */}
      <DeliveryDetails
        delivery={delivery}
        onStatusChange={handleStatusChange}
        onStockStatusChange={handleStockStatusChange}
        onViewInvoice={handleViewInvoice}
        formatDate={formatDate}
        getStatusColor={getStatusColor}
        getStatusLabel={getStatusLabel}
        getPriorityColor={getPriorityColor}
        getPriorityLabel={getPriorityLabel}
        getStockStatusColor={getStockStatusColor}
        getStockStatusLabel={getStockStatusLabel}
        saving={saving}
      />
    </PageLayout>
  );
}
