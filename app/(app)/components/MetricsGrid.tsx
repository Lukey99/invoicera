'use client';
import React from 'react';
import MetricCard, { MetricCardProps } from './MetricCard';

export interface MetricsGridProps {
  metrics: MetricCardProps[];
  columns?: 2 | 3 | 4;
  className?: string;
}

export default function MetricsGrid({ 
  metrics, 
  columns = 4, 
  className = '' 
}: MetricsGridProps) {
  const gridClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={`grid gap-6 ${gridClasses[columns]} ${className}`}>
      {metrics.map((metric, index) => (
        <MetricCard
          key={index}
          {...metric}
        />
      ))}
    </div>
  );
}
