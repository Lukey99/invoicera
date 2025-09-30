import React, { memo } from 'react';
import type { ChartDataPoint } from '../../types';

interface PerformanceMetricsProps {
  chartData: ChartDataPoint[];
  animationProgress: number;
}

const PerformanceMetrics = memo<PerformanceMetricsProps>(({ chartData, animationProgress }) => {
  const totalCumulative = chartData.length > 0 ? chartData[chartData.length - 1].amount : 0;
  const averagePerDay = chartData.length > 0 ? Math.round(totalCumulative / chartData.length) : 0;
  const todayAmount = chartData.length > 1 
    ? chartData[chartData.length - 1].amount - chartData[chartData.length - 2].amount 
    : 0;

  return (
    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
      <div 
        className="grid grid-cols-3 gap-4 transform transition-all duration-1000 delay-700"
        style={{ opacity: Math.max(animationProgress, 0.8) }}
      >
        <div className="text-center p-4 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
          <div className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            {totalCumulative.toLocaleString('fr-FR', {
              style: 'currency',
              currency: 'EUR',
            })}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Total cumulé</div>
        </div>
        
        <div className="text-center p-4 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
          <div className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            {averagePerDay.toLocaleString('fr-FR', { 
              style: 'currency', 
              currency: 'EUR' 
            })}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Moyenne/jour</div>
        </div>
        
        <div className="text-center p-4 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
          <div className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            {todayAmount.toLocaleString('fr-FR', { 
              style: 'currency', 
              currency: 'EUR' 
            })}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">Aujourd'hui</div>
        </div>
      </div>
    </div>
  );
});

PerformanceMetrics.displayName = 'PerformanceMetrics';

export default PerformanceMetrics;
