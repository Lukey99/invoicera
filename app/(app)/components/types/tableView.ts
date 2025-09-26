/**
 * Types pour le système de vues de table
 * Architecture robuste avec types stricts
 */

export interface TableViewConfig {
  // Colonnes
  visibleColumns: string[];
  columnOrder: string[];

  // Filtres et recherche
  filters: Array<{
    key: string;
    value: string;
    operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'gt' | 'lt' | 'gte' | 'lte';
  }>;
  searchQuery: string;
  searchFields: string[];

  // Tri et pagination
  sortConfig: {
    key: string;
    direction: 'asc' | 'desc';
  } | null;
  pageSize: number;

  // Affichage
  density: 'compact' | 'normal' | 'comfortable';
  showRowNumbers: boolean;
  stripedRows: boolean;
}

export interface TableView {
  id: string;
  name: string;
  description: string;
  tableId: string;
  isDefault: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  config: TableViewConfig;
}

export interface TableViewManager {
  // État
  views: TableView[];
  currentView: TableView | null;
  isLoading: boolean;
  currentConfig: TableViewConfig;

  // Actions CRUD
  createView: (name: string, description?: string, isPublic?: boolean) => Promise<TableView>;
  updateView: (id: string, config: Partial<TableViewConfig>) => Promise<TableView>;
  deleteView: (id: string) => Promise<void>;
  loadView: (id: string) => void;
  saveCurrentView: (name: string, description?: string, isPublic?: boolean) => Promise<TableView>;
  duplicateView: (id: string, newName: string) => Promise<TableView>;
  setDefaultView: (id: string) => Promise<void>;

  // Gestion de l'état actuel
  updateCurrentConfig: (config: Partial<TableViewConfig>) => void;
  resetToDefault: () => void;
}

export interface TableViewSelectorProps {
  views: TableView[];
  currentView: TableView | null;
  isLoading: boolean;
  onSelectView: (view: TableView) => void;
  onSaveCurrentView: (name: string, description?: string, isPublic?: boolean) => Promise<TableView>;
  onDeleteView: (id: string) => void;
  onDuplicateView: (id: string, newName: string) => Promise<TableView>;
  onSetDefault: (id: string) => void;
  canCreateView?: boolean;
  canDeleteView?: (view: TableView) => boolean;
  className?: string;
}

export interface UseTableViewManagerOptions {
  tableId: string;
  defaultConfig: TableViewConfig;
  onLoadViews: (tableId: string) => Promise<TableView[]>;
  onSaveView: (view: Omit<TableView, 'id' | 'createdAt' | 'updatedAt'>) => Promise<TableView>;
  onDeleteView: (id: string) => Promise<void>;
  onUpdateView: (id: string, config: Partial<TableViewConfig>) => Promise<TableView>;
}

export interface UseTableWithViewsOptions<T = any> {
  data: T[];
  columns?: Array<{
    key: string;
    label: string;
    sortable?: boolean;
    width?: string;
    render?: (item: T) => React.ReactNode;
  }>;
  tableId: string;
  searchableFields: string[];
  defaultViewConfig: TableViewConfig;
  onLoadViews: (tableId: string) => Promise<TableView[]>;
  onSaveView: (view: Omit<TableView, 'id' | 'createdAt' | 'updatedAt'>) => Promise<TableView>;
  onDeleteView: (id: string) => Promise<void>;
  onUpdateView: (id: string, config: Partial<TableViewConfig>) => Promise<TableView>;
}
