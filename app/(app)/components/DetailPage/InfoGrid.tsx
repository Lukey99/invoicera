import React from 'react';

interface InfoField {
  label: string;
  value: string | React.ReactNode;
  className?: string;
}

interface InfoGridProps {
  fields: InfoField[];
  columns?: number;
  className?: string;
}

export default function InfoGrid({ fields, columns = 2, className = '' }: InfoGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={`grid ${gridCols[columns as keyof typeof gridCols]} gap-4 ${className}`}>
      {fields.map((field, index) => (
        <div
          key={index}
          className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 ${field.className || ''}`}
        >
          <label className="block text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">
            {field.label}
          </label>
          <div className="text-base text-slate-900 dark:text-white">{field.value}</div>
        </div>
      ))}
    </div>
  );
}
