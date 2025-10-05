import React, { memo, useState, useEffect } from 'react';
import { useGlobalPerformance, usePerformanceMeasurement } from '../hooks/useGlobalPerformance';

interface GlobalPerformanceMonitorProps {
  showDetails?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}

const GlobalPerformanceMonitor = memo<GlobalPerformanceMonitorProps>(
  ({ showDetails = false, position = 'bottom-right', className = '' }) => {
    const { metrics, isMonitoring, startMonitoring, stopMonitoring, resetMetrics } =
      useGlobalPerformance();
    const { getStats } = usePerformanceMeasurement();
    const [isVisible, setIsVisible] = useState(false);
    const [stats, setStats] = useState<Record<string, any>>({});

    useEffect(() => {
      if (process.env.NODE_ENV === 'development') {
        startMonitoring();
      }
    }, [startMonitoring]);

    useEffect(() => {
      const interval = setInterval(() => {
        setStats(getStats());
      }, 1000);

      return () => clearInterval(interval);
    }, [getStats]);

    if (process.env.NODE_ENV !== 'development' || !showDetails) {
      return null;
    }

    const positionClasses = {
      'top-left': 'top-4 left-4',
      'top-right': 'top-4 right-4',
      'bottom-left': 'bottom-4 left-4',
      'bottom-right': 'bottom-4 right-4',
    };

    const getFpsColor = (fps: number) => {
      if (fps >= 55) return 'text-green-600';
      if (fps >= 30) return 'text-yellow-600';
      return 'text-red-600';
    };

    const getMemoryColor = (memory: number) => {
      if (memory < 50) return 'text-green-600';
      if (memory < 100) return 'text-yellow-600';
      return 'text-red-600';
    };

    return (
      <div className={`fixed ${positionClasses[position]} z-50 ${className}`}>
        <button
          onClick={() => setIsVisible(!isVisible)}
          className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            metrics.fps < 30
              ? 'bg-red-100 text-red-800 hover:bg-red-200'
              : metrics.fps < 55
                ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                : 'bg-green-100 text-green-800 hover:bg-green-200'
          }`}
          title="Performance Monitor"
        >
          {metrics.fps} FPS
        </button>

        {isVisible && (
          <div className="absolute bottom-12 right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-lg min-w-80 max-w-96">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Performance Monitor
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={isMonitoring ? stopMonitoring : startMonitoring}
                  className={`px-2 py-1 text-xs rounded ${
                    isMonitoring
                      ? 'bg-red-100 text-red-800 hover:bg-red-200'
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                  }`}
                >
                  {isMonitoring ? 'Stop' : 'Start'}
                </button>
                <button
                  onClick={resetMetrics}
                  className="px-2 py-1 text-xs bg-slate-100 text-slate-800 hover:bg-slate-200 rounded"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-slate-500 dark:text-slate-400 mb-1">FPS</div>
                  <div className={`font-medium ${getFpsColor(metrics.fps)}`}>{metrics.fps}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400 mb-1">Memory</div>
                  <div className={`font-medium ${getMemoryColor(metrics.memoryUsage)}`}>
                    {metrics.memoryUsage.toFixed(1)} MB
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400 mb-1">Components</div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {metrics.componentCount}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400 mb-1">Status</div>
                  <div
                    className={`font-medium ${isMonitoring ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {isMonitoring ? 'Monitoring' : 'Stopped'}
                  </div>
                </div>
              </div>

              {Object.keys(stats).length > 0 && (
                <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                  <div className="text-slate-500 dark:text-slate-400 mb-2">
                    Function Performance
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {Object.entries(stats).map(([name, stat]) => (
                      <div key={name} className="flex justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400 truncate">{name}</span>
                        <span className="text-slate-900 dark:text-white">
                          {stat.average.toFixed(1)}ms
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);

GlobalPerformanceMonitor.displayName = 'GlobalPerformanceMonitor';

export default GlobalPerformanceMonitor;
