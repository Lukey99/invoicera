import React, { memo } from 'react';

export interface KpiCardProps {
  label: string;
  value: string;
  icon: string;
  color: string;
  trend?: string;
  change?: string;
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  icon,
  color,
  trend,
  change,
  className = '',
}) => {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-slate-700 hover:border-blue-200 dark:hover:border-slate-600 ${className}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}
      ></div>
      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-2xl shadow-lg`}
          >
            {icon}
          </div>
          {trend && (
            <span
              className={`text-sm font-medium px-2 py-1 rounded-full ${
                trend.startsWith('+')
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">{label}</p>
          {change && <p className="text-xs text-slate-500 dark:text-slate-500">{change}</p>}
        </div>
      </div>
    </div>
  );
};

export default memo(KpiCard);
