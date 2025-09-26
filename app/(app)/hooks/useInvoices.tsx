'use client';

import { useState, useEffect } from 'react';
import { InvoiceService, Invoice } from '../lib/supabase/invoices';

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await InvoiceService.getAll();
      setInvoices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des factures');
      console.error('Erreur useInvoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (
    id: string,
    updates: Partial<Omit<Invoice, 'id' | 'created_at' | 'updated_at'>>
  ) => {
    try {
      const updatedInvoice = await InvoiceService.update(id, updates);
      if (updatedInvoice) {
        setInvoices(prev => prev.map(inv => (inv.id === id ? updatedInvoice : inv)));
      }
      return updatedInvoice;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  const getInvoicesWithoutDelivery = () => {
    return invoices.filter(invoice => invoice.status === 'paid' && !invoice.delivery_id);
  };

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
    refetch,
  };
}
