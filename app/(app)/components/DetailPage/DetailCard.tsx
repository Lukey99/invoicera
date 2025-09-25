import React from 'react';

interface DetailCardProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  topBarColor?: string;
  className?: string;
}

export default function DetailCard({
  title,
  icon,
  children,
  topBarColor = 'from-blue-500 via-purple-500 to-pink-500',
  className = '',
}: DetailCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl ${className}`}
    >
      {/* Barre colorée en haut */}
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${topBarColor}`}></div>

      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl text-white shadow-lg">
            {icon}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
        </div>

        {children}
      </div>
    </div>
  );
}
