'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { ClientService, Client } from '../lib/supabase/clients';

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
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
  }, []);

  const refetch = useCallback(() => {
    fetchClients();
  }, [fetchClients]);

  // Mémorisation des statistiques des clients
  const clientStats = useMemo(() => {
    const totalClients = clients.length;
    const activeClients = clients.filter(client => client.created_at).length;
    const recentClients = clients.filter(client => {
      if (!client.created_at) return false;
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(client.created_at) > thirtyDaysAgo;
    }).length;

    return {
      totalClients,
      activeClients,
      recentClients,
    };
  }, [clients]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  return {
    clients,
    loading,
    error,
    refetch,
    clientStats,
  };
}
