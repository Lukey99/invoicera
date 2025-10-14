'use client';
import { useState, useMemo, useCallback } from 'react';

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

export interface FilterConfig {
  key: string;
  value: string;
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith' | 'gt' | 'lt' | 'gte' | 'lte';
}

export interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
}

export interface UseTableDataOptions<T> {
  data: T[];
  initialSort?: SortConfig;
  initialFilters?: FilterConfig[];
  initialPageSize?: number;
  searchableFields?: (keyof T)[];
}

export function useTableData<T extends Record<string, any>>({
  data,
  initialSort,
  initialFilters = [],
  initialPageSize = 10,
  searchableFields = [],
}: UseTableDataOptions<T>) {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(initialSort || null);
  const [filters, setFilters] = useState<FilterConfig[]>(initialFilters);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Fonction de tri
  const sortData = useCallback((data: T[], sortConfig: SortConfig | null): T[] => {
    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      if (aValue instanceof Date && bValue instanceof Date) {
        return sortConfig.direction === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime();
      }

      return 0;
    });
  }, []);

  // Fonction de filtrage
  const filterData = useCallback((data: T[], filters: FilterConfig[]): T[] => {
    if (filters.length === 0) return data;

    return data.filter(item => {
      return filters.every(filter => {
        const itemValue = item[filter.key];
        const filterValue = filter.value.toLowerCase();

        if (itemValue === null || itemValue === undefined) return false;

        const stringValue = String(itemValue).toLowerCase();

        switch (filter.operator) {
          case 'contains':
            return stringValue.includes(filterValue);
          case 'equals':
            return stringValue === filterValue;
          case 'startsWith':
            return stringValue.startsWith(filterValue);
          case 'endsWith':
            return stringValue.endsWith(filterValue);
          case 'gt':
            return Number(itemValue) > Number(filter.value);
          case 'lt':
            return Number(itemValue) < Number(filter.value);
          case 'gte':
            return Number(itemValue) >= Number(filter.value);
          case 'lte':
            return Number(itemValue) <= Number(filter.value);
          default:
            return true;
        }
      });
    });
  }, []);

  // Fonction de recherche
  const searchData = useCallback((data: T[], query: string, fields: (keyof T)[]): T[] => {
    if (!query || fields.length === 0) return data;

    const searchTerms = query.toLowerCase().split(' ');

    return data.filter(item => {
      return searchTerms.every(term => {
        return fields.some(field => {
          const value = item[field];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(term);
        });
      });
    });
  }, []);

  // Données filtrées et triées
  const processedData = useMemo(() => {
    let result = [...data];

    // Recherche globale
    if (searchQuery) {
      result = searchData(result, searchQuery, searchableFields);
    }

    // Filtres spécifiques
    result = filterData(result, filters);

    // Tri
    result = sortData(result, sortConfig);

    return result;
  }, [data, searchQuery, filters, sortConfig, searchData, filterData, sortData, searchableFields]);

  // Pagination
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return processedData.slice(startIndex, endIndex);
  }, [processedData, currentPage, pageSize]);

  // Métadonnées de pagination
  const pagination = useMemo((): PaginationConfig => {
    return {
      page: currentPage,
      pageSize,
      total: processedData.length,
    };
  }, [currentPage, pageSize, processedData.length]);

  // Actions
  const handleSort = useCallback((key: string) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        // Cycle: desc → asc → null (aucun tri)
        if (prev.direction === 'desc') {
          return { key, direction: 'asc' };
        } else if (prev.direction === 'asc') {
          return null; // Aucun tri
        }
      }
      // Nouvelle colonne: commencer par décroissant
      return { key, direction: 'desc' };
    });
  }, []);

  const handleFilter = useCallback(
    (key: string, value: string, operator: FilterConfig['operator'] = 'contains') => {
      setFilters(prev => {
        const existingFilter = prev.find(f => f.key === key);
        if (existingFilter) {
          if (!value) {
            return prev.filter(f => f.key !== key);
          }
          return prev.map(f => (f.key === key ? { ...f, value, operator } : f));
        }
        if (!value) return prev;
        return [...prev, { key, value, operator }];
      });
    },
    []
  );

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset à la première page lors d'une recherche
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset à la première page lors du changement de taille
  }, []);

  const clearFilters = useCallback(() => {
    setFilters([]);
    setSearchQuery('');
    setCurrentPage(1);
  }, []);

  const clearSort = useCallback(() => {
    setSortConfig(null);
  }, []);

  return {
    // Données
    data: paginatedData,
    allData: processedData,
    pagination,

    // État
    sortConfig,
    filters,
    searchQuery,

    // Actions
    handleSort,
    handleFilter,
    handleSearch,
    handlePageChange,
    handlePageSizeChange,
    clearFilters,
    clearSort,
  };
}
