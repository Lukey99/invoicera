import React, { useMemo, useCallback } from 'react';

export interface ToolbarProps {
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
  };
  filters?: Array<{
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: Array<{ value: string; label: string }>;
  }>;
  actions?: React.ReactNode;
  className?: string;
}

export default function Toolbar({ search, filters = [], actions, className = '' }: ToolbarProps) {
  // Mémoriser les filtres pour éviter les re-renders inutiles
  const memoizedFilters = useMemo(() => filters, [filters]);

  // Mémoriser le handler de recherche
  const handleSearchChange = useCallback(
    (value: string) => {
      search?.onChange(value);
    },
    [search]
  );

  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 ${className}`}
    >
      <div className="flex flex-col sm:flex-row gap-4">
        {search && (
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {search.label || 'Rechercher'}
            </label>
            <div className="relative">
              <input
                aria-label={search.label || 'Recherche'}
                placeholder={search.placeholder || 'Rechercher...'}
                className="w-full h-11 px-4 pl-10 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={search.value}
                onChange={e => handleSearchChange(e.target.value)}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                🔍
              </div>
            </div>
          </div>
        )}

        {memoizedFilters.map((filter, index) => (
          <div key={index} className="sm:w-48">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {filter.label}
            </label>
            <div className="relative">
              <select
                aria-label={filter.label}
                className="w-full h-11 pl-4 pr-10 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                value={filter.value}
                onChange={e => filter.onChange(e.target.value)}
              >
                {filter.options.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg
                  className="w-5 h-5 text-slate-400 dark:text-slate-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
        ))}

        {actions && <div className="flex items-end">{actions}</div>}
      </div>
    </div>
  );
}
