'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Invoice } from '../types';

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/stripe/invoices');
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json?.error || 'Erreur Stripe invoices');
      setInvoices(json.invoices || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des factures');
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (
    id: string,
    updates: Partial<Omit<Invoice, 'id' | 'created_at' | 'updated_at'>>
  ) => {
    try {
      // Pas d’update direct côté Stripe ici; on provoque un refetch
      setTimeout(() => fetchInvoices(), 0);
      return null as any;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  // ✅ MEILLEURE PRATIQUE: useCallback pour éviter les re-créations de fonctions
  const getInvoicesWithoutDelivery = useCallback(() => {
    return invoices.filter(invoice => invoice.status === 'paid' && !invoice.delivery_id);
  }, [invoices]);

  // Récupérer les plus grosses factures en attente de paiement
  const getLargestPendingInvoices = useCallback(
    (limit: number = 5) => {
      return invoices
        .filter(invoice => invoice.status === 'open')
        .sort((a, b) => b.total - a.total)
        .slice(0, limit);
    },
    [invoices]
  );

  // Récupérer les factures bientôt à échéance (créées il y a plus de 20 jours)
  const getInvoicesDueSoon = useCallback(
    (limit: number = 5) => {
      const twentyDaysAgo = new Date();
      twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

      return invoices
        .filter(invoice => {
          if (invoice.status !== 'open' || !invoice.created_at) return false;
          // Factures créées il y a plus de 20 jours (considérées comme bientôt à échéance)
          return new Date(invoice.created_at) < twentyDaysAgo;
        })
        .sort((a, b) => {
          if (!a.created_at || !b.created_at) return 0;
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        })
        .slice(0, limit);
    },
    [invoices]
  );

  // Récupérer les factures récemment payées
  const getRecentlyPaidInvoices = useCallback(
    (limit: number = 5) => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      return invoices
        .filter(
          invoice =>
            invoice.status === 'paid' && invoice.paid_at && new Date(invoice.paid_at) > sevenDaysAgo
        )
        .sort((a, b) => {
          const paidAtA = a.paid_at ? new Date(a.paid_at) : new Date(0);
          const paidAtB = b.paid_at ? new Date(b.paid_at) : new Date(0);
          return paidAtB.getTime() - paidAtA.getTime();
        })
        .slice(0, limit);
    },
    [invoices]
  );

  const refetch = () => {
    fetchInvoices();
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  return {
    invoices,
    loading,
    error,
    updateInvoice,
    getInvoicesWithoutDelivery,
    getLargestPendingInvoices,
    getInvoicesDueSoon,
    getRecentlyPaidInvoices,
    refetch,
  };
}
