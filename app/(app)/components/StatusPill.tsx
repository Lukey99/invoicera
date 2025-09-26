import React from 'react';

type Status =
  | 'paid'
  | 'open'
  | 'void'
  | 'uncollectible'
  | 'pending'
  | 'in_transit'
  | 'delivered'
  | string;

function getClasses(status: string): string {
  if (status === 'paid' || status === 'delivered') {
    return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
  }
  if (status === 'open' || status === 'in_transit') {
    return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
  }
  if (status === 'pending') {
    return 'bg-sky-500/15 text-sky-700 dark:text-sky-300';
  }
  return 'bg-gray-500/15 text-gray-700 dark:text-gray-300';
}

function translateStatus(status: string): string {
  const translations: Record<string, string> = {
    'paid': 'Payée',
    'open': 'En attente',
    'void': 'Annulée',
    'uncollectible': 'Impayable',
    'pending': 'En cours',
    'in_transit': 'En transit',
    'delivered': 'Livrée',
    'draft': 'Brouillon',
  };
  
  return translations[status] || status;
}

export interface StatusPillProps {
  status: Status;
  className?: string;
}

export default function StatusPill({ status, className }: StatusPillProps) {
  const classes = getClasses(String(status));
  const translatedStatus = translateStatus(String(status));
  
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${classes} ${className ?? ''}`.trim()}
    >
      {translatedStatus}
    </span>
  );
}
