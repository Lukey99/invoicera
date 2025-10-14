'use client';
import { useState, useEffect, useMemo } from 'react';

export interface DeliveryNotification {
  id: string;
  reference: string;
  status: 'pending' | 'in_transit' | 'delivered';
  priority: 'low' | 'normal' | 'high';
  clientName: string;
  createdAt: string;
  updatedAt: string;
  invoiceId?: string;
  invoiceNumber?: string;
}

export interface DeliveryNotifications {
  pendingCount: number;
  inTransitCount: number;
  urgentCount: number;
  totalCount: number;
  notifications: DeliveryNotification[];
}

export default function useDeliveryNotifications() {
  const [deliveries, setDeliveries] = useState<DeliveryNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const mockDeliveries: DeliveryNotification[] = [
      {
        id: 'del_001',
        reference: 'LIV-2025-0101-001',
        status: 'pending',
        priority: 'high',
        clientName: 'Acme Corp',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 jours
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 jour
        invoiceId: 'in_001',
        invoiceNumber: 'INV-2025-001',
      },
      {
        id: 'del_002',
        reference: 'LIV-2025-0101-002',
        status: 'in_transit',
        priority: 'normal',
        clientName: 'Beta SARL',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 jours
        updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 heures
        invoiceId: 'in_002',
        invoiceNumber: 'INV-2025-002',
      },
      {
        id: 'del_003',
        reference: 'LIV-2025-0101-003',
        status: 'pending',
        priority: 'normal',
        clientName: 'Gamma Inc',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 jour
        updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 heures
        invoiceId: 'in_003',
        invoiceNumber: 'INV-2025-003',
      },
      {
        id: 'del_004',
        reference: 'LIV-2025-0101-004',
        status: 'in_transit',
        priority: 'high',
        clientName: 'Delta Ltd',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 jours
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 heures
        invoiceId: 'in_004',
        invoiceNumber: 'INV-2025-004',
      },
      {
        id: 'del_005',
        reference: 'LIV-2025-0101-005',
        status: 'delivered',
        priority: 'normal',
        clientName: 'Epsilon Corp',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 jours
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 heure
        invoiceId: 'in_005',
        invoiceNumber: 'INV-2025-005',
      },
    ];

    (async () => {
      try {
        let useMock = false;
        try {
          if (typeof window !== 'undefined') {
            useMock = localStorage.getItem('invoicera_data_source') === 'mock';
          }
        } catch {}

        const url = useMock ? '/api/deliveries?mock=1' : '/api/deliveries';
        const res = await fetch(url);
        if (res.ok) {
          const json = await res.json();
          const items: DeliveryNotification[] = json.deliveries ?? [];
          setDeliveries(items.length > 0 ? items : mockDeliveries);
        } else {
          setDeliveries(mockDeliveries);
        }
      } catch {
        setDeliveries(mockDeliveries);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const notifications = useMemo((): DeliveryNotifications => {
    const pendingCount = deliveries.filter(d => d.status === 'pending').length;
    const inTransitCount = deliveries.filter(d => d.status === 'in_transit').length;
    const urgentCount = deliveries.filter(
      d => d.priority === 'high' && d.status !== 'delivered'
    ).length;
    const totalCount = pendingCount + inTransitCount;

    // Trier par priorité et date de création
    const sortedNotifications = deliveries
      .filter(d => d.status !== 'delivered')
      .sort((a, b) => {
        // Priorité d'abord
        const priorityOrder = { high: 3, normal: 2, low: 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;

        // Puis par date de création (plus ancien en premier)
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

    return {
      pendingCount,
      inTransitCount,
      urgentCount,
      totalCount,
      notifications: sortedNotifications,
    };
  }, [deliveries]);

  const updateDeliveryStatus = (id: string, status: 'pending' | 'in_transit' | 'delivered') => {
    setDeliveries(prev =>
      prev.map(d => (d.id === id ? { ...d, status, updatedAt: new Date().toISOString() } : d))
    );
  };

  const createDelivery = (deliveryData: any) => {
    const newDelivery: DeliveryNotification = {
      id: `del_${Date.now()}`,
      reference: deliveryData.reference,
      status: 'pending',
      priority: deliveryData.priority,
      clientName: deliveryData.clientName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      invoiceId: deliveryData.invoiceId,
      invoiceNumber: deliveryData.invoiceNumber,
    };

    setDeliveries(prev => [newDelivery, ...prev]);
  };

  return {
    deliveries,
    notifications,
    loading,
    updateDeliveryStatus,
    createDelivery,
  };
}
