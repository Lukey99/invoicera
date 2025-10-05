import React, { memo } from 'react';
import type { Metric } from '../../types';

interface MetricCardProps {
  metric: Metric;
  index: number;
}

const MetricCard = memo<MetricCardProps>(({ metric, index }) => {
  return (
    <div
      className={`${metric.bgClass} rounded-xl p-4 border ${metric.borderClass} transition-all duration-300 hover:shadow-lg hover:border-opacity-60`}
      style={{
        animationDelay: `${index * 100}ms`,
        background: `linear-gradient(135deg, ${metric.bgClass.includes('from-') ? '' : 'var(--tw-gradient-stops)'}, rgba(255,255,255,0.1))`,
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p
            className={`text-xs font-medium transition-colors duration-300 ${metric.textClass} hover:opacity-80`}
          >
            {metric.title}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 transition-colors duration-300 hover:text-slate-700 dark:hover:text-slate-200">
            {metric.value}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 transition-colors duration-300 hover:text-slate-700 dark:hover:text-slate-300">
            {metric.description}
          </p>
          <div className="flex items-center gap-1 mt-2">
            <span
              className={`text-xs font-medium transition-colors duration-300 ${
                metric.trend.direction === 'up'
                  ? 'text-green-600 hover:text-green-700'
                  : 'text-red-600 hover:text-red-700'
              }`}
            >
              {metric.trend.direction === 'up' ? '↗' : '↘'} {metric.trend.value}%
            </span>
            <span className="text-xs text-slate-500 hover:text-slate-600 transition-colors duration-300">
              vs mois dernier
            </span>
          </div>
        </div>
        <div
          className={`w-10 h-10 ${metric.iconBgClass} rounded-lg flex items-center justify-center text-white text-lg shadow-md transition-all duration-300 hover:shadow-lg hover:brightness-110`}
          style={{
            background: `linear-gradient(135deg, ${metric.iconBgClass.includes('from-') ? '' : 'var(--tw-gradient-stops)'}, rgba(255,255,255,0.2))`,
          }}
        >
          {metric.icon}
        </div>
      </div>
    </div>
  );
});

MetricCard.displayName = 'MetricCard';

export default MetricCard;
