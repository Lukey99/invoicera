'use client';

import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useServerSentEvents } from './useServerSentEvents';

export interface StripeInvoice {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number; // cents
  currency: string;
  created_at?: string;
  paid_at?: string | null;
  due_date?: string | null;
  hosted_invoice_url?: string;
  invoice_pdf?: string | null;
}

interface UseStripeInvoicesReturn {
  invoices: StripeInvoice[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  listAll: (limit?: number) => Promise<StripeInvoice[]>;
  getById: (id: string) => Promise<any>;
}

export function useStripeInvoices(): UseStripeInvoicesReturn {
  const [invoices, setInvoices] = useState<StripeInvoice[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Abonnement SSE pour les mises à jour en temps réel
  const sse = useServerSentEvents({ url: '/api/stripe/sse', events: ['payment_update'], autoConnect: true });
  const sseDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  const listAll = useCallback(async (limit: number = 50): Promise<StripeInvoice[]> => {
    const res = await fetch(`/api/stripe/invoices?limit=${limit}`);
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json?.error || 'Erreur liste factures Stripe');
    return json.invoices as StripeInvoice[];
  }, []);

  const getById = useCallback(async (id: string) => {
    const res = await fetch(`/api/stripe/invoices/${id}`);
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json?.error || 'Erreur facture Stripe');
    return json.invoice;
  }, []);

  const load = useCallback(async (isInitialLoad = true) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      setError(null);
      const data = await listAll(100);
      setInvoices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  }, [listAll]);

  const refetch = useCallback(async () => {
    await load(false); // Refetch sans loading spinner
  }, [load]);

  useEffect(() => {
    load();
  }, [load]);

  // Refetch automatique sur événement SSE
  useEffect(() => {
    if (sse.lastMessage?.type === 'payment_update') {
      // Éviter les refetch en double pour le même message
      const messageId = sse.lastMessage?.data?.id || sse.lastMessage?.timestamp;
      if (messageId && messageId === lastMessageIdRef.current) {
        return;
      }
      
      lastMessageIdRef.current = messageId;
      
      if (sseDebounceRef.current) clearTimeout(sseDebounceRef.current);
      sseDebounceRef.current = setTimeout(() => {
        load(false); // Refetch silencieux
      }, 400); // Debounce de 400ms
    }
    return () => {
      if (sseDebounceRef.current) {
        clearTimeout(sseDebounceRef.current);
        sseDebounceRef.current = null;
      }
    };
  }, [sse.lastMessage, load]);

  return {
    invoices,
    loading,
    error,
    refetch,
    listAll,
    getById,
  };
}


