import React from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  stats?: {
    label: string;
    value: string | number;
  };
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
  stats,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
        {description && <p className="text-slate-600 dark:text-slate-400 mt-1">{description}</p>}
      </div>
      <div className="flex items-center gap-3">
        {stats && (
          <div className="text-sm text-slate-500 dark:text-slate-400">
            {stats.value} {stats.label}
          </div>
        )}
        {actions}
      </div>
    </div>
  );
};

export default PageHeader;
