import React, { memo } from 'react';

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

export interface StatusPillProps {
  status: Status;
  className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({ status, className }) => {
  const classes = getClasses(String(status));
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${classes} ${className ?? ''}`.trim()}
    >
      {status}
    </span>
  );
};

export default memo(StatusPill);
