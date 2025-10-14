'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../../lib/types/database';

type Payment = Database['public']['Tables']['payments']['Row'];

interface UsePaymentsReturn {
  payments: Payment[];
  loading: boolean;
  error: string | null;
  refreshPayments: () => Promise<void>;
  getPaymentById: (id: string) => Payment | undefined;
  getPaymentsByStatus: (status: Payment['status']) => Payment[];
  getRecentPayments: (limit?: number) => Payment[];
}

export function usePayments(): UsePaymentsReturn {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Charger les paiements
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setPayments(data || []);
    } catch (err) {
      console.error('❌ Error fetching payments:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Charger les paiements au montage
  useEffect(() => {
    fetchPayments();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Écouter les changements en temps réel avec Supabase Realtime
  useEffect(() => {
    console.log('🔔 Setting up Supabase Realtime subscription...');
    
    const channel = supabase
      .channel('payments_realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          console.log('🎉 Nouveau paiement détecté via Realtime:', payload.new);
          setPayments(prev => [payload.new as Payment, ...prev]);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          console.log('🔄 Paiement mis à jour via Realtime:', payload.new);
          setPayments(prev =>
            prev.map(payment =>
              payment.id === payload.new.id ? payload.new as Payment : payment
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          console.log('🗑️ Paiement supprimé via Realtime:', payload.old);
          setPayments(prev =>
            prev.filter(payment => payment.id !== payload.old.id)
          );
        }
      )
      .subscribe((status) => {
        console.log('📡 Statut de la souscription Realtime:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Connexion Realtime établie !');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Erreur de connexion Realtime');
        }
      });

    return () => {
      console.log('🔌 Fermeture de la connexion Realtime...');
      supabase.removeChannel(channel);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Obtenir un paiement par ID
  const getPaymentById = useCallback((id: string) => {
    return payments.find(payment => payment.id === id);
  }, [payments]);

  // Obtenir les paiements par statut
  const getPaymentsByStatus = useCallback((status: Payment['status']) => {
    return payments.filter(payment => payment.status === status);
  }, [payments]);

  // Obtenir les paiements récents
  const getRecentPayments = useCallback((limit = 10) => {
    return payments.slice(0, limit);
  }, [payments]);

  return {
    payments,
    loading,
    error,
    refreshPayments: fetchPayments,
    getPaymentById,
    getPaymentsByStatus,
    getRecentPayments,
  };
}
