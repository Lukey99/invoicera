import React from 'react';

interface Metric {
  title: string;
  value: string;
  icon: string;
  gradient: string;
  bgGradient: string;
  darkBgGradient: string;
  description?: string;
}

interface MetricsGridProps {
  metrics: Metric[];
  columns?: number;
  className?: string;
}

export default function MetricsGrid({ metrics, columns = 4, className = '' }: MetricsGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={`grid ${gridCols[columns as keyof typeof gridCols]} gap-6 ${className}`}>
      {metrics.map((metric, index) => (
        <div
          key={index}
          className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${metric.bgGradient} dark:bg-gradient-to-br ${metric.darkBgGradient} p-6 border border-white/20 dark:border-slate-700/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl backdrop-blur-sm`}
        >
          {/* Effet de brillance */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center text-xl text-white shadow-lg`}
              >
                {metric.icon}
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                  {metric.value}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  {metric.title}
                </div>
              </div>
            </div>

            {metric.description && (
              <div className="text-xs text-slate-600 dark:text-slate-400">{metric.description}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
