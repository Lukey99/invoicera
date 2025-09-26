'use client';

import { useState, useEffect } from 'react';
import { ClientService, Client } from '../lib/supabase/clients';

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ClientService.getAll();
      setClients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des clients');
      console.error('Erreur useClients:', err);
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchClients();
  };

  useEffect(() => {
    fetchClients();
  }, []);

  return {
    clients,
    loading,
    error,
    refetch,
  };
}
