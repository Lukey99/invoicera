'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export interface SupabaseStatus {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook pour gérer la connexion Supabase
 */
export function useSupabase() {
  const [status, setStatus] = useState<SupabaseStatus>({
    isConnected: false,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const testConnection = async () => {
      try {
        setStatus(prev => ({ ...prev, isLoading: true, error: null }));

        const supabase = createClient();
        
        // Test simple de connexion avec timeout
        const connectionPromise = supabase
          .from('invoices')
          .select('id')
          .limit(1);

        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout de connexion')), 5000)
        );

        const { data, error } = await Promise.race([connectionPromise, timeoutPromise]);

        if (error) {
          // Si cette requête échoue, on teste avec une autre table
          const { error: healthError } = await supabase
            .from('deliveries')
            .select('id')
            .limit(1);

          if (healthError) {
            throw new Error('Impossible de se connecter à Supabase');
          }
        }

        setStatus({
          isConnected: true,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('Erreur de connexion Supabase:', error);
        setStatus({
          isConnected: false,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Erreur inconnue',
        });
      }
    };

    testConnection();
  }, []);

  return status;
}

/**
 * Hook pour obtenir le client Supabase
 */
export function useSupabaseClient() {
  return createClient();
}
