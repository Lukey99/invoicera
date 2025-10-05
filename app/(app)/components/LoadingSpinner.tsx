import React, { memo } from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'white' | 'gray';
  text?: string;
  className?: string;
}

const LoadingSpinner = memo<LoadingSpinnerProps>(
  ({ size = 'md', color = 'primary', text, className = '' }) => {
    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-8 w-8',
      lg: 'h-12 w-12',
      xl: 'h-16 w-16',
    };

    const colorClasses = {
      primary: 'border-blue-500',
      secondary: 'border-slate-500',
      white: 'border-white',
      gray: 'border-slate-400',
    };

    return (
      <div className={`flex flex-col items-center justify-center ${className}`}>
        <div
          className={`animate-spin rounded-full border-2 border-t-transparent ${sizeClasses[size]} ${colorClasses[color]}`}
          role="status"
          aria-label="Chargement en cours"
        >
          <span className="sr-only">Chargement...</span>
        </div>
        {text && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{text}</p>}
      </div>
    );
  }
);

LoadingSpinner.displayName = 'LoadingSpinner';

export default LoadingSpinner;
