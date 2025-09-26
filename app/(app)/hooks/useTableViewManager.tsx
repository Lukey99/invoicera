/**
 * Hook de gestion des vues de table
 * Architecture robuste avec gestion d'état stable et optimisée
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TableView,
  TableViewConfig,
  TableViewManager,
  UseTableViewManagerOptions,
} from '../components/types/tableView';

export function useTableViewManager({
  tableId,
  defaultConfig,
  onLoadViews,
  onSaveView,
  onDeleteView,
  onUpdateView,
}: UseTableViewManagerOptions): TableViewManager {
  // État local
  const [views, setViews] = useState<TableView[]>([]);
  const [currentView, setCurrentView] = useState<TableView | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentConfig, setCurrentConfig] = useState<TableViewConfig>(defaultConfig);

  // Charger les vues au montage
  useEffect(() => {
    if (!onLoadViews) return;

    const loadViews = async () => {
      setIsLoading(true);
      try {
        const loadedViews = await onLoadViews(tableId);
        setViews(loadedViews);

        // Charger la vue par défaut si elle existe
        const defaultView = loadedViews.find(v => v.isDefault);
        if (defaultView) {
          setCurrentView(defaultView);
          setCurrentConfig(defaultView.config);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des vues:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadViews();
  }, [tableId]); // ✅ Seulement tableId comme dépendance

  // Créer une nouvelle vue
  const createView = useCallback(
    async (name: string, description = '', isPublic = false): Promise<TableView> => {
      if (!onSaveView) {
        throw new Error('onSaveView non fourni');
      }

      const newView: Omit<TableView, 'id' | 'createdAt' | 'updatedAt'> = {
        name,
        description,
        tableId,
        isDefault: false,
        isPublic,
        config: { ...currentConfig },
      };

      try {
        const savedView = await onSaveView(newView);
        setViews(prev => [...prev, savedView]);
        setCurrentView(savedView);
        return savedView;
      } catch (error) {
        console.error('Erreur lors de la création de la vue:', error);
        throw error;
      }
    },
    [currentConfig, onSaveView, tableId]
  );

  // Mettre à jour une vue
  const updateView = useCallback(
    async (id: string, config: Partial<TableViewConfig>): Promise<TableView> => {
      if (!onUpdateView) {
        throw new Error('onUpdateView non fourni');
      }

      try {
        const updatedView = await onUpdateView(id, config);
        setViews(prev => prev.map(v => (v.id === id ? updatedView : v)));

        if (currentView?.id === id) {
          setCurrentView(updatedView);
          setCurrentConfig(updatedView.config);
        }

        return updatedView;
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la vue:', error);
        throw error;
      }
    },
    [onUpdateView, currentView]
  );

  // Supprimer une vue
  const deleteView = useCallback(
    async (id: string): Promise<void> => {
      if (!onDeleteView) {
        throw new Error('onDeleteView non fourni');
      }

      try {
        await onDeleteView(id);
        setViews(prev => prev.filter(v => v.id !== id));

        if (currentView?.id === id) {
          setCurrentView(null);
          setCurrentConfig(defaultConfig);
        }
      } catch (error) {
        console.error('Erreur lors de la suppression de la vue:', error);
        throw error;
      }
    },
    [onDeleteView, currentView, defaultConfig]
  );

  // Dupliquer une vue
  const duplicateView = useCallback(
    async (id: string, newName: string): Promise<TableView> => {
      const viewToDuplicate = views.find(v => v.id === id);
      if (!viewToDuplicate) {
        throw new Error('Vue non trouvée pour la duplication');
      }

      const duplicatedView: Omit<TableView, 'id' | 'createdAt' | 'updatedAt'> = {
        ...viewToDuplicate,
        name: newName,
        isDefault: false,
        isPublic: false,
      };

      try {
        const savedView = (await onSaveView?.(duplicatedView)) || duplicatedView;
        setViews(prev => [...prev, savedView]);
        return savedView;
      } catch (error) {
        console.error('Erreur lors de la duplication de la vue:', error);
        throw error;
      }
    },
    [views, onSaveView]
  );

  // Définir une vue comme par défaut
  const setDefaultView = useCallback(
    async (id: string): Promise<void> => {
      const oldDefault = views.find(v => v.isDefault);
      const newDefault = views.find(v => v.id === id);

      if (!newDefault) {
        throw new Error('Vue par défaut non trouvée');
      }

      try {
        // Désactiver l'ancienne vue par défaut
        if (oldDefault && oldDefault.id !== id) {
          // Mettre à jour la vue pour la désactiver comme par défaut
          const updatedView = { ...oldDefault, isDefault: false };
          setViews(prev => prev.map(v => (v.id === oldDefault.id ? updatedView : v)));
        }
        // Définir la nouvelle vue par défaut
        const newDefaultView = { ...newDefault, isDefault: true };
        setViews(prev => prev.map(v => (v.id === id ? newDefaultView : v)));
      } catch (error) {
        console.error('Erreur lors de la définition de la vue par défaut:', error);
        throw error;
      }
    },
    [views, updateView]
  );

  // Charger une vue spécifique
  const loadView = useCallback(
    (id: string) => {
      const viewToLoad = views.find(v => v.id === id);
      if (viewToLoad) {
        setCurrentView(viewToLoad);
        setCurrentConfig(viewToLoad.config);
      } else {
        // Si la vue n'existe pas, revenir à la vue par défaut ou à la config par défaut
        const defaultView = views.find(v => v.isDefault);
        if (defaultView) {
          setCurrentView(defaultView);
          setCurrentConfig(defaultView.config);
        } else {
          setCurrentView(null);
          setCurrentConfig(defaultConfig);
        }
      }
    },
    [views, defaultConfig]
  );

  // Sauvegarder la configuration actuelle comme une nouvelle vue
  const saveCurrentView = useCallback(
    async (name: string, description = '', isPublic = false): Promise<TableView> => {
      return createView(name, description, isPublic);
    },
    [createView]
  );

  // Mettre à jour la configuration actuelle
  const updateCurrentConfig = useCallback((config: Partial<TableViewConfig>) => {
    setCurrentConfig(prev => ({ ...prev, ...config }));
  }, []);

  // Réinitialiser à la configuration par défaut
  const resetToDefault = useCallback(() => {
    const defaultView = views.find(v => v.isDefault);
    if (defaultView) {
      setCurrentView(defaultView);
      setCurrentConfig(defaultView.config);
    } else {
      setCurrentView(null);
      setCurrentConfig(defaultConfig);
    }
  }, [views, defaultConfig]);

  // Interface stable avec useMemo pour éviter les re-renders inutiles
  return useMemo(
    () => ({
      views,
      currentView,
      isLoading,
      currentConfig,
      createView,
      updateView,
      deleteView,
      loadView,
      saveCurrentView,
      duplicateView,
      setDefaultView,
      updateCurrentConfig,
      resetToDefault,
    }),
    [
      views,
      currentView,
      isLoading,
      currentConfig,
      createView,
      updateView,
      deleteView,
      loadView,
      saveCurrentView,
      duplicateView,
      setDefaultView,
      updateCurrentConfig,
      resetToDefault,
    ]
  );
}
