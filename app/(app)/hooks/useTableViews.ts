import { useState, useEffect, useCallback } from 'react';
import {
  TableViewService,
  TableView,
  CreateTableViewData,
  UpdateTableViewData,
} from '../lib/supabase/tableViews';

export interface UseTableViewsReturn {
  views: TableView[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createView: (data: CreateTableViewData) => Promise<TableView>;
  updateView: (id: string, data: UpdateTableViewData) => Promise<TableView>;
  deleteView: (id: string) => Promise<void>;
  getView: (id: string) => Promise<TableView | null>;
  getDefaultView: (tableId: string) => Promise<TableView | null>;
  setAsDefault: (id: string, tableId: string) => Promise<void>;
  getPublicViews: (tableId: string) => Promise<TableView[]>;
  duplicateView: (id: string, newName: string) => Promise<TableView>;
  searchViews: (query: string, tableId?: string) => Promise<TableView[]>;
}

export function useTableViews(tableId: string): UseTableViewsReturn {
  const [views, setViews] = useState<TableView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Charger toutes les vues pour une table
  const loadViews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await TableViewService.getByTableId(tableId);
      setViews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des vues');
      console.error('Erreur lors du chargement des vues:', err);
    } finally {
      setLoading(false);
    }
  }, [tableId]);

  // Charger au montage
  useEffect(() => {
    loadViews();
  }, [loadViews]);

  // Créer une vue
  const createView = useCallback(async (data: CreateTableViewData): Promise<TableView> => {
    try {
      setError(null);
      const newView = await TableViewService.create(data);
      setViews(prev => [newView, ...prev]);
      return newView;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la création de la vue';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Mettre à jour une vue
  const updateView = useCallback(
    async (id: string, data: UpdateTableViewData): Promise<TableView> => {
      try {
        setError(null);
        const updatedView = await TableViewService.update(id, data);
        setViews(prev => prev.map(view => (view.id === id ? updatedView : view)));
        return updatedView;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erreur lors de la mise à jour de la vue';
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  // Supprimer une vue
  const deleteView = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null);
      await TableViewService.delete(id);
      setViews(prev => prev.filter(view => view.id !== id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la suppression de la vue';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Récupérer une vue par ID
  const getView = useCallback(async (id: string): Promise<TableView | null> => {
    try {
      setError(null);
      return await TableViewService.getById(id);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération de la vue';
      setError(errorMessage);
      return null;
    }
  }, []);

  // Récupérer la vue par défaut
  const getDefaultView = useCallback(async (tableId: string): Promise<TableView | null> => {
    try {
      setError(null);
      return await TableViewService.getDefaultByTableId(tableId);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération de la vue par défaut';
      setError(errorMessage);
      return null;
    }
  }, []);

  // Définir une vue comme par défaut
  const setAsDefault = useCallback(
    async (id: string, tableId: string): Promise<void> => {
      try {
        setError(null);
        await TableViewService.setAsDefault(id, tableId);
        // Recharger les vues pour mettre à jour les statuts
        await loadViews();
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Erreur lors de la définition de la vue par défaut';
        setError(errorMessage);
        throw err;
      }
    },
    [loadViews]
  );

  // Récupérer les vues publiques
  const getPublicViews = useCallback(async (tableId: string): Promise<TableView[]> => {
    try {
      setError(null);
      return await TableViewService.getPublicByTableId(tableId);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la récupération des vues publiques';
      setError(errorMessage);
      return [];
    }
  }, []);

  // Dupliquer une vue
  const duplicateView = useCallback(async (id: string, newName: string): Promise<TableView> => {
    try {
      setError(null);
      const duplicatedView = await TableViewService.duplicate(id, newName);
      setViews(prev => [duplicatedView, ...prev]);
      return duplicatedView;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la duplication de la vue';
      setError(errorMessage);
      throw err;
    }
  }, []);

  // Rechercher des vues
  const searchViews = useCallback(async (query: string, tableId?: string): Promise<TableView[]> => {
    try {
      setError(null);
      return await TableViewService.search(query, tableId);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Erreur lors de la recherche de vues';
      setError(errorMessage);
      return [];
    }
  }, []);

  return {
    views,
    loading,
    error,
    refetch: loadViews,
    createView,
    updateView,
    deleteView,
    getView,
    getDefaultView,
    setAsDefault,
    getPublicViews,
    duplicateView,
    searchViews,
  };
}
