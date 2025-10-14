'use client';
import React from 'react';

export interface SortableHeaderProps {
  children: React.ReactNode;
  sortKey: string;
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  onSort: (key: string) => void;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

export default function SortableHeader({
  children,
  sortKey,
  sortConfig,
  onSort,
  className = '',
  align = 'left',
}: SortableHeaderProps) {
  const isActive = sortConfig?.key === sortKey;
  const direction = isActive ? sortConfig.direction : null;

  const getSortIcon = () => {
    if (!isActive) {
      return (
        <svg
          className="w-4 h-4 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
      );
    }

    if (direction === 'asc') {
      return (
        <svg
          className="w-4 h-4 text-blue-600 dark:text-blue-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
          />
        </svg>
      );
    }

    return (
      <svg
        className="w-4 h-4 text-blue-600 dark:text-blue-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4"
        />
      </svg>
    );
  };

  const getAlignmentClass = () => {
    switch (align) {
      case 'center':
        return 'text-center';
      case 'right':
        return 'text-right';
      default:
        return 'text-left';
    }
  };

  return (
    <th
      className={`
        px-6 py-3 text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider
        bg-slate-50 dark:bg-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700
        transition-colors duration-200 select-none whitespace-nowrap
        ${getAlignmentClass()}
        ${className}
      `}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-2 group">
        <span className="group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">
          {children}
        </span>
        <div className="flex flex-col">{getSortIcon()}</div>
      </div>
    </th>
  );
}
