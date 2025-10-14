import React from 'react';

export interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export interface TableHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

export interface TableRowProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export interface TableCellProps {
  children: React.ReactNode;
  className?: string;
  align?: 'left' | 'center' | 'right';
}

export default function Table({ children, className = '' }: TableProps) {
  return (
    <div
      className={`bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full">{children}</table>
      </div>
    </div>
  );
}

export function TableHeader({ children, className = '' }: TableHeaderProps) {
  return <thead className={`bg-slate-50 dark:bg-slate-700/50 ${className}`}>{children}</thead>;
}

export function TableBody({ children, className = '' }: TableBodyProps) {
  return (
    <tbody className={`divide-y divide-slate-200 dark:divide-slate-700 ${className}`}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, className = '', hover = true, onClick }: TableRowProps) {
  const hoverClass = hover ? 'hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors' : '';
  return (
    <tr className={`${hoverClass} ${className}`} onClick={onClick}>
      {children}
    </tr>
  );
}

export function TableCell({ children, className = '', align = 'left' }: TableCellProps) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];

  return <td className={`px-6 py-4 ${alignClass} ${className}`}>{children}</td>;
}

export function TableHeaderCell({ children, className = '', align = 'left' }: TableCellProps) {
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];

  return (
    <th
      className={`px-6 py-4 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap ${alignClass} ${className}`}
    >
      {children}
    </th>
  );
}
