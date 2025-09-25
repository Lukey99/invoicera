import React from 'react';
import BackButton from './BackButton';

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  stats?: {
    label: string;
    value: string | number;
  };
  backButton?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export default function PageHeader({
  title,
  description,
  actions,
  stats,
  backButton,
  className = '',
}: PageHeaderProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      {/* Bouton de retour en haut */}
      {backButton && (
        <div className="flex items-center">
          <BackButton onClick={backButton.onClick} label={backButton.label} />
        </div>
      )}
      
      {/* Titre et description */}
      <div className="flex items-center justify-between">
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
    </div>
  );
}
