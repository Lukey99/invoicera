import React, { memo } from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
  variant?: 'text' | 'rectangular' | 'circular';
  animation?: 'pulse' | 'wave' | 'none';
  lines?: number;
}

const Skeleton = memo<SkeletonProps>(
  ({
    width = '100%',
    height = '1rem',
    className = '',
    variant = 'rectangular',
    animation = 'pulse',
    lines = 1,
  }) => {
    const baseClasses = 'bg-slate-200 dark:bg-slate-700';

    const animationClasses = {
      pulse: 'animate-pulse',
      wave: 'animate-wave',
      none: '',
    };

    const variantClasses = {
      text: 'rounded',
      rectangular: 'rounded-lg',
      circular: 'rounded-full',
    };

    const skeletonClasses = `
    ${baseClasses}
    ${animationClasses[animation]}
    ${variantClasses[variant]}
    ${className}
  `.trim();

    if (lines > 1) {
      return (
        <div className="space-y-2">
          {Array.from({ length: lines }, (_, index) => (
            <div
              key={index}
              className={skeletonClasses}
              style={{
                width: index === lines - 1 ? '75%' : width,
                height,
              }}
            />
          ))}
        </div>
      );
    }

    return <div className={skeletonClasses} style={{ width, height }} />;
  }
);

Skeleton.displayName = 'Skeleton';

// Composants de skeleton spécialisés
export const SkeletonCard = memo(() => (
  <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
    <div className="flex items-center space-x-4">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="space-y-2 flex-1">
        <Skeleton width="60%" height={16} />
        <Skeleton width="40%" height={14} />
      </div>
    </div>
    <div className="mt-4 space-y-2">
      <Skeleton width="100%" height={14} />
      <Skeleton width="80%" height={14} />
    </div>
  </div>
));

SkeletonCard.displayName = 'SkeletonCard';

export const SkeletonTable = memo(({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex space-x-4">
        <Skeleton width="20%" height={16} />
        <Skeleton width="30%" height={16} />
        <Skeleton width="25%" height={16} />
        <Skeleton width="15%" height={16} />
        <Skeleton width="10%" height={16} />
      </div>
    ))}
  </div>
));

SkeletonTable.displayName = 'SkeletonTable';

export const SkeletonChart = memo(() => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton width="200px" height={20} />
      <Skeleton width="100px" height={16} />
    </div>
    <div className="h-64 bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
      <div className="h-full flex items-end space-x-2">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton
            key={index}
            width="12%"
            height={`${Math.random() * 80 + 20}%`}
            className="rounded-t"
          />
        ))}
      </div>
    </div>
  </div>
));

SkeletonChart.displayName = 'SkeletonChart';

export default Skeleton;
