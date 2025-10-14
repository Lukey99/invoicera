'use client';

import { useCallback, useEffect, useState } from 'react';

export function useStripeInvoicesMetrics(lastDays: number = 30) {
  const [productsSold, setProductsSold] = useState<number>(0);
  const [paidInvoices, setPaidInvoices] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/stripe/invoices/metrics?last_days=${lastDays}`);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json?.error || 'Erreur métriques invoices');
      setProductsSold(json.productsSold || 0);
      setPaidInvoices(json.paidInvoices || 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, [lastDays]);

  useEffect(() => {
    load();
  }, [load]);

  return { productsSold, paidInvoices, loading, error, refetch: load };
}


