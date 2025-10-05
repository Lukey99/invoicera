import React, { memo } from 'react';
import type { TimeRange, ChartColors } from '../../types';

interface ChartLegendProps {
  timeRange: TimeRange;
  colors: ChartColors;
}

const ChartLegend = memo<ChartLegendProps>(({ timeRange, colors }) => {
  return (
    <div className="flex items-center justify-center gap-8 mb-6">
      <div className="group relative">
        <div className="flex items-center gap-3 px-6 py-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/50 dark:border-slate-600/50 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-500 transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className="w-4 h-4 rounded-full shadow-lg group-hover:shadow-xl transition-all duration-300"
                style={{ backgroundColor: colors.stroke }}
              ></div>
              <div
                className="absolute inset-0 w-4 h-4 rounded-full animate-ping opacity-20"
                style={{ backgroundColor: colors.stroke }}
              ></div>
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-slate-800 dark:group-hover:text-slate-100 transition-colors duration-300">
                Période actuelle
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors duration-300">
                {timeRange === '1w'
                  ? 'Cette semaine'
                  : timeRange === '1m'
                    ? 'Ce mois'
                    : 'Cette année'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="group relative">
        <div className="flex items-center gap-3 px-6 py-3 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200/50 dark:border-slate-600/50 hover:bg-amber-50/80 dark:hover:bg-amber-900/20 hover:border-amber-300 dark:hover:border-amber-600 transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className="w-4 h-4 rounded-full border-2 border-dashed shadow-lg group-hover:shadow-xl group-hover:border-amber-500 transition-all duration-300"
                style={{ borderColor: '#EAB308' }}
              ></div>
              <div
                className="absolute inset-0 w-4 h-4 rounded-full border-2 border-dashed animate-ping opacity-20"
                style={{ borderColor: '#EAB308' }}
              ></div>
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-800 dark:group-hover:text-amber-200 transition-colors duration-300">
                Période précédente
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300">
                {timeRange === '1w'
                  ? 'Semaine dernière'
                  : timeRange === '1m'
                    ? 'Mois dernier'
                    : 'Année dernière'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ChartLegend.displayName = 'ChartLegend';

export default ChartLegend;
