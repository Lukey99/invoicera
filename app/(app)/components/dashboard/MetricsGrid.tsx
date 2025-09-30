import React, { memo } from 'react';
import MetricCard from './MetricCard';
import type { Metric } from '../../types';

interface MetricsGridProps {
  metrics: Metric[];
}

const MetricsGrid = memo<MetricsGridProps>(({ metrics }) => {
  return (
    <section className="mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-all duration-300 hover:gap-5">
        {metrics.map((metric, index) => (
          <MetricCard key={metric.title} metric={metric} index={index} />
        ))}
      </div>
    </section>
  );
});

MetricsGrid.displayName = 'MetricsGrid';

export default MetricsGrid;
