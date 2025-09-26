import { useState, useEffect, useCallback } from 'react';
import {
  DeliveryService,
  Delivery,
  CreateDeliveryData,
  UpdateDeliveryData,
} from '../lib/supabase/deliveries';

export interface UseDeliveriesReturn {
  deliveries: Delivery[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createDelivery: (data: CreateDeliveryData) => Promise<Delivery>;
  updateDelivery: (id: string, data: UpdateDeliveryData) => Promise<Delivery>;
  deleteDelivery: (id: string) => Promise<void>;
  getDelivery: (id: string) => Promise<Delivery | null>;
  getDeliveriesByStatus: (status: string) => Promise<Delivery[]>;
  getOverdueDeliveries: () => Promise<Delivery[]>;
  searchDeliveries: (query: string) => Promise<Delivery[]>;
  createDeliveryFromInvoice: (
    invoiceId: string,
    data: Omit<CreateDeliveryData, 'stripe_invoice_ref_id'>
  ) => Promise<Delivery>;
  updateDeliveryStatus: (id: string, status: string) => Promise<Delivery>;
}

export function useDeliveries(): UseDeliveriesReturn {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger toutes les livraisons
  const loadDeliveries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await DeliveryService.getAll();
      setDeliveries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des livraisons');
      console.error('Erreur lors du chargement des livraisons:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger au montage
  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  // Créer une livraison
  const createDelivery = useCallback(async (data: CreateDeliveryData): Promise<Delivery> => {
    try {
      setError(null);
      const newDelivery = await DeliveryService.create(data);
      setDeliveries(prev => [newDelivery, ...prev]);
      return newDelivery;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la création de la livraison';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Mettre à jour une livraison
  const updateDelivery = useCallback(
    async (id: string, data: UpdateDeliveryData): Promise<Delivery> => {
      try {
        setError(null);
        const updatedDelivery = await DeliveryService.update(id, data);
        setDeliveries(prev =>
          prev.map(delivery => (delivery.id === id ? updatedDelivery : delivery))
        );
        return updatedDelivery;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la livraison';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Supprimer une livraison
  const deleteDelivery = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      await DeliveryService.delete(id);
      setDeliveries(prev => prev.filter(delivery => delivery.id !== id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la suppression de la livraison';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Récupérer une livraison par ID
  const getDelivery = useCallback(async (id: string): Promise<Delivery | null> => {
    try {
      setError(null);
      return await DeliveryService.getById(id);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération de la livraison';
      setError(errorMessage);
      return null;
    }
  }, []);

  // Récupérer les livraisons par statut
  const getDeliveriesByStatus = useCallback(async (status: string): Promise<Delivery[]> => {
    try {
      setError(null);
      return await DeliveryService.getByStatus(status);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des livraisons par statut';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Récupérer les livraisons en retard
  const getOverdueDeliveries = useCallback(async (): Promise<Delivery[]> => {
    try {
      setError(null);
      return await DeliveryService.getOverdue();
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des livraisons en retard';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Rechercher des livraisons
  const searchDeliveries = useCallback(async (query: string): Promise<Delivery[]> => {
    try {
      setError(null);
      return await DeliveryService.search(query);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la recherche de livraisons';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Créer une livraison à partir d'une facture
  const createDeliveryFromInvoice = useCallback(
    async (
      invoiceId: string,
      data: Omit<CreateDeliveryData, 'stripe_invoice_ref_id'>
    ): Promise<Delivery> => {
      try {
        setError(null);
        const newDelivery = await DeliveryService.createFromInvoice(invoiceId, data);
        setDeliveries(prev => [newDelivery, ...prev]);
        return newDelivery;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Erreur lors de la création de la livraison à partir de la facture';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Mettre à jour le statut d'une livraison
  const updateDeliveryStatus = useCallback(
    async (id: string, status: string): Promise<Delivery> => {
      try {
        setError(null);
        const updatedDelivery = await DeliveryService.updateStatus(id, status);
        setDeliveries(prev =>
          prev.map(delivery => (delivery.id === id ? updatedDelivery : delivery))
        );
        return updatedDelivery;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Erreur lors de la mise à jour du statut de la livraison';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  return {
    deliveries,
    loading,
    error,
    refetch: loadDeliveries,
    createDelivery,
    updateDelivery,
    deleteDelivery,
    getDelivery,
    getDeliveriesByStatus,
    getOverdueDeliveries,
    searchDeliveries,
    createDeliveryFromInvoice,
    updateDeliveryStatus,
  };
}
