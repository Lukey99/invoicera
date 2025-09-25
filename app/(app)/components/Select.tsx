'use client';
import React from 'react';

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  label?: string;
  error?: string;
  className?: string;
  selectClassName?: string;
}

export default function Select({
  label,
  error,
  className = '',
  selectClassName = '',
  children,
  ...props
}: SelectProps) {
  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          {...props}
          className={`
            w-full px-3 py-2 pr-8
            border border-slate-300 dark:border-slate-600 
            rounded-lg 
            bg-white dark:bg-slate-700 
            text-slate-900 dark:text-white 
            text-sm
            focus:ring-2 focus:ring-blue-500 focus:border-transparent 
            disabled:opacity-50 disabled:cursor-not-allowed
            appearance-none cursor-pointer
            transition-colors duration-200
            whitespace-nowrap
            ${error ? 'border-red-500 focus:ring-red-500' : ''}
            ${selectClassName}
          `}
          style={{ textOverflow: 'ellipsis' }}
        >
          {children}
        </select>
        {/* Flèche personnalisée */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <svg
            className="w-4 h-4 text-slate-500 dark:text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
