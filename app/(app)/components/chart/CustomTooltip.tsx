import React, { memo } from 'react';
import type { TooltipData, TimeRange, ChartDataPoint } from '../../types';

interface CustomTooltipProps extends TooltipData {
  timeRange: TimeRange;
  chartData: ChartDataPoint[];
}

const CustomTooltip = memo<CustomTooltipProps>(
  ({ active, payload, label, timeRange, chartData }) => {
    if (!active || !payload || payload.length === 0) {
      return null;
    }

    const currentData = payload[0].payload as ChartDataPoint;
    const currentAmount = currentData.amount;
    const previousAmount = currentData.amountPrevious;
    const dailyAmount = currentData.dailyAmount;

    // Déterminer si c'est une donnée passée ou future
    const isPastData = currentData.pastAmount !== null;
    const isFutureData = currentData.futureAmount !== null;
    const isCurrentTime = currentData.isCurrentTime;

    // Calculer la progression par rapport au point précédent
    const previousIndex =
      chartData && Array.isArray(chartData) ? chartData.findIndex(d => d.day === label) - 1 : -1;
    const previousPoint = previousIndex >= 0 && chartData ? chartData[previousIndex] : null;
    const progression = previousPoint ? currentAmount - previousPoint.amount : 0;
    const progressionPercent =
      previousPoint && previousPoint.amount > 0 ? (progression / previousPoint.amount) * 100 : 0;

    // Formater la date selon la période
    const formatDate = () => {
      if (timeRange === '1w') {
        const date = new Date(currentData.date);
        return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
      } else if (timeRange === '1m') {
        const date = new Date(currentData.date);
        return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
      } else {
        const date = new Date(currentData.date);
        return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
      }
    };

    return (
      <div
        className="bg-gradient-to-br from-white/95 to-slate-50/95 dark:from-slate-800/95 dark:to-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-600/50 rounded-2xl p-4 shadow-2xl transform transition-all duration-300 scale-105 min-w-64"
        style={{ transform: 'translate(-10px, -15px) scale(0.9)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <div
            className={`w-2 h-2 rounded-full ${
              isCurrentTime
                ? 'bg-red-400 animate-pulse'
                : isFutureData
                  ? 'bg-slate-400'
                  : 'bg-green-400 animate-pulse'
            }`}
          ></div>
          <p className="text-slate-700 dark:text-white/80 text-xs font-medium">{formatDate()}</p>
          {isCurrentTime && (
            <span className="px-2 py-1 text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full">
              Aujourd'hui
            </span>
          )}
          {isFutureData && !isCurrentTime && (
            <span className="px-2 py-1 text-xs bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 rounded-full">
              Futur
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* CA cumulé actuel */}
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">CA cumulé</p>
            <p
              className={`text-xl font-bold ${
                isFutureData && !isCurrentTime
                  ? 'text-slate-500 dark:text-slate-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {currentAmount.toLocaleString('fr-FR', {
                style: 'currency',
                currency: 'EUR',
              })}
              {isFutureData && !isCurrentTime && <span className="text-sm ml-1">(projection)</span>}
            </p>
            {/* Progression du jour - pour les données passées et aujourd'hui */}
            {progression !== 0 && (isPastData || isCurrentTime) && (
              <div className="flex items-center gap-2 mt-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    progression > 0
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {progression > 0 ? '↗' : '↘'} {Math.abs(progressionPercent).toFixed(1)}%
                </span>
              </div>
            )}

            {/* Message pour les données futures */}
            {isFutureData && !isCurrentTime && (
              <div className="mt-2">
                <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  Données projetées
                </span>
              </div>
            )}
          </div>

          {/* Colonne droite */}
          <div className="space-y-4">
            {/* Montant de la période */}
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                {timeRange === '1w'
                  ? 'Gain du jour'
                  : timeRange === '1m'
                    ? 'Gain du mois'
                    : "Gain de l'année"}
              </p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {dailyAmount.toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </p>
            </div>

            {/* Comparaison avec période précédente */}
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                {timeRange === '1w'
                  ? 'Semaine dernière'
                  : timeRange === '1m'
                    ? 'Mois dernier'
                    : 'Année dernière'}
              </p>
              <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                {previousAmount.toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'EUR',
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

CustomTooltip.displayName = 'CustomTooltip';

export default CustomTooltip;
