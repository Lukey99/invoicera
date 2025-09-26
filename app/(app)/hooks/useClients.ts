import { useState, useEffect, useCallback } from 'react';
import { ClientService, Client, CreateClientData, UpdateClientData } from '../lib/supabase/clients';

export interface UseClientsReturn {
  clients: Client[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createClient: (data: CreateClientData) => Promise<Client>;
  updateClient: (id: string, data: UpdateClientData) => Promise<Client>;
  deleteClient: (id: string) => Promise<void>;
  getClient: (id: string) => Promise<Client | null>;
  getClientsByStatus: (status: string) => Promise<Client[]>;
  getClientsByType: (type: string) => Promise<Client[]>;
  getClientsByCategory: (category: string) => Promise<Client[]>;
  searchClients: (query: string) => Promise<Client[]>;
  getMostActiveClients: (limit?: number) => Promise<Client[]>;
  updateClientStats: (
    id: string,
    totalOrders: number,
    totalValue: number,
    lastOrderDate?: string
  ) => Promise<Client>;
}

export function useClients(): UseClientsReturn {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger tous les clients
  const loadClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ClientService.getAll();
      setClients(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des clients');
      console.error('Erreur lors du chargement des clients:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger au montage
  useEffect(() => {
    loadClients();
  }, [loadClients]);

  // Créer un client
  const createClient = useCallback(async (data: CreateClientData): Promise<Client> => {
    try {
      setError(null);
      const newClient = await ClientService.create(data);
      setClients(prev => [newClient, ...prev]);
      return newClient;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la création du client';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Mettre à jour un client
  const updateClient = useCallback(async (id: string, data: UpdateClientData): Promise<Client> => {
    try {
      setError(null);
      const updatedClient = await ClientService.update(id, data);
      setClients(prev => prev.map(client => (client.id === id ? updatedClient : client)));
      return updatedClient;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la mise à jour du client';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Supprimer un client
  const deleteClient = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      await ClientService.delete(id);
      setClients(prev => prev.filter(client => client.id !== id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la suppression du client';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Récupérer un client par ID
  const getClient = useCallback(async (id: string): Promise<Client | null> => {
    try {
      setError(null);
      return await ClientService.getById(id);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération du client';
      setError(errorMessage);
      return null;
    }
  }, []);

  // Récupérer les clients par statut
  const getClientsByStatus = useCallback(async (status: string): Promise<Client[]> => {
    try {
      setError(null);
      return await ClientService.getByStatus(status);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des clients par statut';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Récupérer les clients par type
  const getClientsByType = useCallback(async (type: string): Promise<Client[]> => {
    try {
      setError(null);
      return await ClientService.getByType(type);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération des clients par type';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Récupérer les clients par catégorie
  const getClientsByCategory = useCallback(async (category: string): Promise<Client[]> => {
    try {
      setError(null);
      return await ClientService.getByCategory(category);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des clients par catégorie';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Rechercher des clients
  const searchClients = useCallback(async (query: string): Promise<Client[]> => {
    try {
      setError(null);
      return await ClientService.search(query);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la recherche de clients';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Récupérer les clients les plus actifs
  const getMostActiveClients = useCallback(async (limit: number = 10): Promise<Client[]> => {
    try {
      setError(null);
      return await ClientService.getMostActive(limit);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la récupération des clients les plus actifs';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Mettre à jour les statistiques d'un client
  const updateClientStats = useCallback(
    async (
      id: string,
      totalOrders: number,
      totalValue: number,
      lastOrderDate?: string
    ): Promise<Client> => {
      try {
        setError(null);
        const updatedClient = await ClientService.updateStats(
          id,
          totalOrders,
          totalValue,
          lastOrderDate
        );
        setClients(prev => prev.map(client => (client.id === id ? updatedClient : client)));
        return updatedClient;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : 'Erreur lors de la mise à jour des statistiques du client';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  return {
    clients,
    loading,
    error,
    refetch: loadClients,
    createClient,
    updateClient,
    deleteClient,
    getClient,
    getClientsByStatus,
    getClientsByType,
    getClientsByCategory,
    searchClients,
    getMostActiveClients,
    updateClientStats,
  };
}
