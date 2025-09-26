'use client';

import { useState, useEffect } from 'react';
import { DeliveryService, Delivery } from '../lib/supabase/deliveries';

export function useDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await DeliveryService.getAll();
      setDeliveries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des livraisons');
      console.error('Erreur useDeliveries:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateDeliveryStatus = async (id: string, status: string) => {
    try {
      const updatedDelivery = await DeliveryService.updateStatus(id, status);
      if (updatedDelivery) {
        setDeliveries(prev => prev.map(del => (del.id === id ? updatedDelivery : del)));
      }
      return updatedDelivery;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  const refetch = () => {
    fetchDeliveries();
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  return {
    deliveries,
    loading,
    error,
    updateDeliveryStatus,
    refetch,
  };
}
