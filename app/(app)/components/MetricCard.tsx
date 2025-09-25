'use client';
import React from 'react';

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease' | 'neutral';
    period: string;
  };
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'indigo' | 'pink' | 'teal';
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'stable';
  };
  description?: string;
  className?: string;
}

export default function MetricCard({
  title,
  value,
  change,
  icon,
  color,
  trend,
  description,
  className = '',
}: MetricCardProps) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    red: 'from-red-500 to-red-600',
    indigo: 'from-indigo-500 to-indigo-600',
    pink: 'from-pink-500 to-pink-600',
    teal: 'from-teal-500 to-teal-600',
  };

  const backgroundColorClasses = {
    blue: 'bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/10 dark:to-blue-800/20',
    green:
      'bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/10 dark:to-green-800/20',
    purple:
      'bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/10 dark:to-purple-800/20',
    orange:
      'bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-900/10 dark:to-orange-800/20',
    red: 'bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-900/10 dark:to-red-800/20',
    indigo:
      'bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/10 dark:to-indigo-800/20',
    pink: 'bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-900/10 dark:to-pink-800/20',
    teal: 'bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/10 dark:to-teal-800/20',
  };

  const hoverColorClasses = {
    blue: 'hover:from-blue-100 hover:to-blue-200 dark:hover:from-blue-900/20 dark:hover:to-blue-800/40',
    green:
      'hover:from-green-100 hover:to-green-200 dark:hover:from-green-900/20 dark:hover:to-green-800/40',
    purple:
      'hover:from-purple-100 hover:to-purple-200 dark:hover:from-purple-900/20 dark:hover:to-purple-800/40',
    orange:
      'hover:from-orange-100 hover:to-orange-200 dark:hover:from-orange-900/20 dark:hover:to-orange-800/40',
    red: 'hover:from-red-100 hover:to-red-200 dark:hover:from-red-900/20 dark:hover:to-red-800/40',
    indigo:
      'hover:from-indigo-100 hover:to-indigo-200 dark:hover:from-indigo-900/20 dark:hover:to-indigo-800/40',
    pink: 'hover:from-pink-100 hover:to-pink-200 dark:hover:from-pink-900/20 dark:hover:to-pink-800/40',
    teal: 'hover:from-teal-100 hover:to-teal-200 dark:hover:from-teal-900/20 dark:hover:to-teal-800/40',
  };

  const changeColors = {
    increase: 'text-green-600 dark:text-green-400',
    decrease: 'text-red-600 dark:text-red-400',
    neutral: 'text-slate-600 dark:text-slate-400',
  };

  const trendIcons = {
    up: '📈',
    down: '📉',
    stable: '➡️',
  };

  return (
    <div
      className={`${backgroundColorClasses[color]} rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-500 ease-out group hover:bg-gradient-to-br ${hoverColorClasses[color]} ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div
          className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center text-white text-xl group-hover:scale-105 group-hover:shadow-lg transition-all duration-500 ease-out shadow-md`}
        >
          {icon}
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-sm">
            <span className="text-slate-500 dark:text-slate-400">
              {trendIcons[trend.direction]}
            </span>
            <span
              className={`font-medium ${trend.direction === 'up' ? 'text-green-600 dark:text-green-400' : trend.direction === 'down' ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}
            >
              {trend.value}%
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wide group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors duration-500 ease-out">
          {title}
        </div>
        <p className="text-3xl font-bold text-slate-900 dark:text-white group-hover:text-slate-800 dark:group-hover:text-slate-100 transition-colors duration-500 ease-out">
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </p>

        {change && (
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${changeColors[change.type]}`}>
              {change.type === 'increase' ? '+' : change.type === 'decrease' ? '-' : ''}
              {Math.abs(change.value)}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{change.period}</span>
          </div>
        )}

        {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
    </div>
  );
}
