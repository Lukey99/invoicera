import React from 'react';
import PageHeader from './PageHeader';
import Toolbar from './Toolbar';
import MetricsGrid from './MetricsGrid';
import { MetricCardProps } from './MetricCard';
import { TableView } from './types/tableView';

export interface PageLayoutProps {
  title: string;
  description?: string;
  stats?: MetricCardProps[];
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
  views?: {
    views: TableView[];
    currentView: TableView | null;
    isLoading: boolean;
    onSelectView: (view: TableView) => void;
    onSaveCurrentView: (
      name: string,
      description?: string,
      isPublic?: boolean
    ) => Promise<TableView>;
    onDeleteView: (id: string) => void;
    onDuplicateView: (id: string, newName: string) => Promise<TableView>;
    onSetDefault: (id: string) => void;
    canCreateView?: boolean;
    canDeleteView?: (view: TableView) => boolean;
  };
  backButton?: {
    label: string;
    onClick: () => void;
  };
  children: React.ReactNode;
  className?: string;
}

export default function PageLayout({
  title,
  description,
  stats,
  actions,
  search,
  filters = [],
  views,
  backButton,
  children,
  className = '',
}: PageLayoutProps) {
  return (
    <div className={`space-y-8 ${className}`}>
      <PageHeader title={title} description={description} backButton={backButton} />

      {stats && stats.length > 0 && <MetricsGrid metrics={stats} />}

      {(search || filters.length > 0 || actions || views) && (
        <Toolbar search={search} filters={filters} actions={actions} views={views} />
      )}

      {children}
    </div>
  );
}
