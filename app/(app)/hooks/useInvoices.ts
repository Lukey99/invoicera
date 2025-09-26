import { useState, useEffect, useCallback } from 'react';
import {
  InvoiceService,
  Invoice,
  CreateInvoiceData,
  UpdateInvoiceData,
} from '../lib/supabase/invoices';

export interface UseInvoicesReturn {
  invoices: Invoice[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createInvoice: (data: CreateInvoiceData) => Promise<Invoice>;
  updateInvoice: (id: string, data: UpdateInvoiceData) => Promise<Invoice>;
  deleteInvoice: (id: string) => Promise<void>;
  getInvoice: (id: string) => Promise<Invoice | null>;
  getPaidInvoices: () => Promise<Invoice[]>;
  getInvoicesWithoutDelivery: () => Promise<Invoice[]>;
  searchInvoices: (query: string) => Promise<Invoice[]>;
}

export function useInvoices(): UseInvoicesReturn {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger toutes les factures
  const loadInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await InvoiceService.getAll();
      setInvoices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des factures');
      console.error('Erreur lors du chargement des factures:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger au montage
  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  // Créer une facture
  const createInvoice = useCallback(async (data: CreateInvoiceData): Promise<Invoice> => {
    try {
      setError(null);
      const newInvoice = await InvoiceService.create(data);
      setInvoices(prev => [newInvoice, ...prev]);
      return newInvoice;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la création de la facture';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Mettre à jour une facture
  const updateInvoice = useCallback(
    async (id: string, data: UpdateInvoiceData): Promise<Invoice> => {
      try {
        setError(null);
        const updatedInvoice = await InvoiceService.update(id, data);
        setInvoices(prev => prev.map(invoice => (invoice.id === id ? updatedInvoice : invoice)));
        return updatedInvoice;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la facture';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Supprimer une facture
  const deleteInvoice = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      await InvoiceService.delete(id);
      setInvoices(prev => prev.filter(invoice => invoice.id !== id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la suppression de la facture';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Récupérer une facture par ID
  const getInvoice = useCallback(async (id: string): Promise<Invoice | null> => {
    try {
      setError(null);
      return await InvoiceService.getById(id);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération de la facture';
      setError(errorMessage);
      return null;
    }
  }, []);

  // Récupérer les factures payées
  const getPaidInvoices = useCallback(async (): Promise<Invoice[]> => {
    try {
      setError(null);
      return await InvoiceService.getPaid();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération des factures payées';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Récupérer les factures sans livraison
  const getInvoicesWithoutDelivery = useCallback(async (): Promise<Invoice[]> => {
    try {
      setError(null);
      return await InvoiceService.getWithoutDelivery();
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des factures sans livraison';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Rechercher des factures
  const searchInvoices = useCallback(async (query: string): Promise<Invoice[]> => {
    try {
      setError(null);
      return await InvoiceService.search(query);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la recherche de factures';
      setError(errorMessage);
      return [];
    }
  }, []);

  return {
    invoices,
    loading,
    error,
    refetch: loadInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    getInvoice,
    getPaidInvoices,
    getInvoicesWithoutDelivery,
    searchInvoices,
  };
}
