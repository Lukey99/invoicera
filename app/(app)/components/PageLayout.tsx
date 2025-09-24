import React from 'react';
import PageHeader from './PageHeader';
import Toolbar from './Toolbar';

export interface PageLayoutProps {
  title: string;
  description?: string;
  stats?: {
    label: string;
    value: string | number;
  };
  actions?: React.ReactNode;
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
  children: React.ReactNode;
  className?: string;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  description,
  stats,
  actions,
  search,
  filters = [],
  children,
  className = '',
}) => {
  return (
    <div className={`space-y-8 ${className}`}>
      <PageHeader title={title} description={description} stats={stats} actions={actions} />

      {(search || filters.length > 0) && (
        <Toolbar search={search} filters={filters} actions={actions} />
      )}

      {children}
    </div>
  );
};

export default PageLayout;
