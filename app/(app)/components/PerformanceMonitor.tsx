import React, { memo, useEffect, useState } from 'react';
import { usePerformance } from '../hooks/usePerformance';

interface PerformanceMonitorProps {
  componentName: string;
  threshold?: number; // Warning threshold in ms
  showDetails?: boolean;
  className?: string;
}

const PerformanceMonitor = memo<PerformanceMonitorProps>(
  ({
    componentName,
    threshold = 16, // 60fps = 16.67ms per frame
    showDetails = false,
    className = '',
  }) => {
    const { metrics, logPerformance } = usePerformance(componentName);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      if (process.env.NODE_ENV === 'development') {
        logPerformance();
      }
    }, [logPerformance]);

    const isSlowRender = metrics.averageRenderTime > threshold;
    const shouldShow = process.env.NODE_ENV === 'development' && showDetails;

    if (!shouldShow) {
      return null;
    }

    return (
      <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
        <button
          onClick={() => setIsVisible(!isVisible)}
          className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            isSlowRender
              ? 'bg-red-100 text-red-800 hover:bg-red-200'
              : 'bg-green-100 text-green-800 hover:bg-green-200'
          }`}
          title={`Performance: ${componentName}`}
        >
          {componentName} {isSlowRender ? '⚠️' : '✅'}
        </button>

        {isVisible && (
          <div className="absolute bottom-12 right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-lg min-w-64">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
              Performance: {componentName}
            </h3>
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <div>Renders: {metrics.renderCount}</div>
              <div>Last render: {metrics.lastRenderTime.toFixed(2)}ms</div>
              <div>Average: {metrics.averageRenderTime.toFixed(2)}ms</div>
              <div className={`font-medium ${isSlowRender ? 'text-red-600' : 'text-green-600'}`}>
                Status: {isSlowRender ? 'Slow' : 'Good'}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

PerformanceMonitor.displayName = 'PerformanceMonitor';

export default PerformanceMonitor;
