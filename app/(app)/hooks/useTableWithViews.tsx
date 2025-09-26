/**
 * Hook principal pour la gestion des tables avec vues
 * Architecture unifiée et stable
 */

import { useCallback, useEffect, useMemo } from 'react';
import { useTableData, FilterConfig, SortConfig } from './useTableData';
import { useTableViewManager } from './useTableViewManager';
import {
  TableView,
  TableViewConfig,
  UseTableWithViewsOptions,
} from '../components/types/tableView';

export function useTableWithViews<T extends Record<string, any> = any>({
  data,
  columns,
  tableId,
  searchableFields,
  defaultViewConfig,
  onLoadViews,
  onSaveView,
  onDeleteView,
  onUpdateView,
}: UseTableWithViewsOptions<T>) {
  // Hook de gestion des données de table
  const tableData = useTableData<T>({
    data,
    searchableFields,
  });

  // Hook de gestion des vues
  const viewManager = useTableViewManager({
    tableId,
    defaultConfig: defaultViewConfig,
    onLoadViews,
    onSaveView,
    onDeleteView,
    onUpdateView,
  });

  // Synchroniser la configuration actuelle avec les vues (seulement lors de la sauvegarde)
  const syncCurrentConfig = useCallback(() => {
    const currentConfig: TableViewConfig = {
      visibleColumns: columns?.map(col => col.key) || [],
      columnOrder: columns?.map(col => col.key) || [],
      filters: tableData.filters,
      searchQuery: tableData.searchQuery,
      searchFields: searchableFields,
      sortConfig: tableData.sortConfig,
      pageSize: tableData.pagination.pageSize,
      density: 'normal',
      showRowNumbers: false,
      stripedRows: true,
    };

    viewManager.updateCurrentConfig(currentConfig);
  }, [
    columns,
    tableData.filters,
    tableData.searchQuery,
    tableData.sortConfig,
    tableData.pagination.pageSize,
    searchableFields,
  ]);

  // Appliquer une vue
  const applyView = useCallback(
    (viewConfig: TableViewConfig) => {
      // Appliquer les filtres
      viewConfig.filters.forEach(filter => {
        tableData.handleFilter(filter.key, filter.value, filter.operator);
      });

      // Appliquer la recherche
      if (viewConfig.searchQuery) {
        tableData.handleSearch(viewConfig.searchQuery);
      }

      // Appliquer le tri
      if (viewConfig.sortConfig) {
        tableData.handleSort(viewConfig.sortConfig.key);
      }

      // Appliquer la taille de page
      tableData.handlePageSizeChange(viewConfig.pageSize);
    },
    [tableData]
  );

  // Charger une vue
  const loadView = useCallback(
    (view: TableView) => {
      viewManager.loadView(view.id);
      applyView(view.config);
    },
    [viewManager, applyView]
  );

  // Sauvegarder la vue actuelle
  const saveCurrentView = useCallback(
    async (name: string, description = '', isPublic = false): Promise<TableView> => {
      const currentConfig: TableViewConfig = {
        visibleColumns: columns?.map(col => col.key) || [],
        columnOrder: columns?.map(col => col.key) || [],
        filters: tableData.filters,
        searchQuery: tableData.searchQuery,
        searchFields: searchableFields,
        sortConfig: tableData.sortConfig,
        pageSize: tableData.pagination.pageSize,
        density: 'normal',
        showRowNumbers: false,
        stripedRows: true,
      };

      // Mettre à jour la config actuelle avant de sauvegarder
      viewManager.updateCurrentConfig(currentConfig);

      return await viewManager.saveCurrentView(name, description, isPublic);
    },
    [tableData, columns, searchableFields, viewManager]
  );

  // Dupliquer une vue
  const duplicateView = useCallback(
    async (id: string, newName: string): Promise<TableView> => {
      return await viewManager.duplicateView(id, newName);
    },
    [viewManager]
  );

  // Supprimer une vue
  const deleteView = useCallback(
    async (id: string): Promise<void> => {
      return await viewManager.deleteView(id);
    },
    [viewManager]
  );

  // Définir une vue par défaut
  const setDefaultView = useCallback(
    async (id: string): Promise<void> => {
      return await viewManager.setDefaultView(id);
    },
    [viewManager]
  );

  // Interface unifiée et stable
  return useMemo(
    () => ({
      // Données de la table
      data: tableData.data,
      paginatedItems: tableData.data, // Alias pour compatibilité
      pagination: tableData.pagination,
      sortConfig: tableData.sortConfig,
      searchQuery: tableData.searchQuery,
      filters: tableData.filters,
      isLoading: viewManager.isLoading,

      // Actions de la table
      handleSort: tableData.handleSort,
      handleSearch: tableData.handleSearch,
      handleFilter: tableData.handleFilter,
      handlePageChange: tableData.handlePageChange,
      handlePageSizeChange: tableData.handlePageSizeChange,
      clearFilters: tableData.clearFilters,

      // Gestion des vues
      loadView,
      saveCurrentView,
      deleteView,
      duplicateView,
      setDefaultView,
      views: {
        views: viewManager.views,
        currentView: viewManager.currentView,
        isLoading: viewManager.isLoading,
        onSelectView: loadView,
        onSaveCurrentView: saveCurrentView,
        onDeleteView: deleteView,
        onDuplicateView: duplicateView,
        onSetDefault: setDefaultView,
        canCreateView: true,
        canDeleteView: (view: TableView) => !view.isDefault,
      },
    }),
    [tableData, viewManager, loadView, saveCurrentView, deleteView, duplicateView, setDefaultView]
  );
}
