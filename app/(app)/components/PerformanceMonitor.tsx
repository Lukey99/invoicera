'use client';
import React, { useEffect, useState } from 'react';

interface PerformanceMetrics {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isCollecting, setIsCollecting] = useState(false);

  useEffect(() => {
    // Seulement en développement
    if (process.env.NODE_ENV !== 'development') return;

    setIsCollecting(true);

    // Initialiser les métriques avec des valeurs par défaut
    setMetrics({
      fcp: 0,
      lcp: 0,
      fid: 0,
      cls: 0,
      ttfb: 0,
    });

    const observer = new PerformanceObserver(list => {
      const entries = list.getEntries();

      entries.forEach(entry => {
        if (entry.entryType === 'paint') {
          if (entry.name === 'first-contentful-paint') {
            setMetrics(prev => ({ ...prev, fcp: entry.startTime }) as PerformanceMetrics);
          }
        }

        if (entry.entryType === 'largest-contentful-paint') {
          setMetrics(prev => ({ ...prev, lcp: entry.startTime }) as PerformanceMetrics);
        }

        if (entry.entryType === 'first-input') {
          const fidEntry = entry as any;
          setMetrics(
            prev =>
              ({
                ...prev,
                fid: fidEntry.processingStart - fidEntry.startTime,
              }) as PerformanceMetrics
          );
        }

        if (entry.entryType === 'layout-shift') {
          const layoutShiftEntry = entry as any;
          if (!layoutShiftEntry.hadRecentInput) {
            setMetrics(
              prev =>
                ({
                  ...prev,
                  cls: (prev?.cls || 0) + layoutShiftEntry.value,
                }) as PerformanceMetrics
            );
          }
        }
      });
    });

    // Observer les métriques
    observer.observe({
      entryTypes: ['paint', 'largest-contentful-paint', 'first-input', 'layout-shift'],
    });

    // Navigation timing
    const navigationEntry = performance.getEntriesByType(
      'navigation'
    )[0] as PerformanceNavigationTiming;
    if (navigationEntry) {
      setMetrics(
        prev =>
          ({
            ...prev,
            ttfb: navigationEntry.responseStart - navigationEntry.requestStart,
          }) as PerformanceMetrics
      );
    }

    // Récupérer les métriques existantes
    const paintEntries = performance.getEntriesByType('paint');
    const lcpEntries = performance.getEntriesByType('largest-contentful-paint');

    paintEntries.forEach(entry => {
      if (entry.name === 'first-contentful-paint') {
        setMetrics(prev => ({ ...prev, fcp: entry.startTime }) as PerformanceMetrics);
      }
    });

    lcpEntries.forEach(entry => {
      setMetrics(prev => ({ ...prev, lcp: entry.startTime }) as PerformanceMetrics);
    });

    // Timeout pour arrêter la collecte
    const timeout = setTimeout(() => {
      setIsCollecting(false);
    }, 5000);

    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  if (process.env.NODE_ENV !== 'development' || !metrics) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className={`px-3 py-2 rounded-lg text-xs font-mono transition-colors ${
          isCollecting
            ? 'bg-orange-600 text-white hover:bg-orange-700'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {isCollecting ? '🔄 Collecting...' : '📊 Perf'}
      </button>

      {isVisible && (
        <div className="absolute bottom-12 left-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 shadow-lg min-w-64">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Performance Metrics
            </h3>
            {isCollecting && (
              <div className="flex items-center gap-1 text-xs text-orange-600">
                <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse"></div>
                Collecting...
              </div>
            )}
          </div>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">FCP:</span>
              <span
                className={
                  metrics.fcp > 0
                    ? metrics.fcp < 1800
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-slate-400'
                }
              >
                {metrics.fcp > 0 ? `${metrics.fcp.toFixed(0)}ms` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">LCP:</span>
              <span
                className={
                  metrics.lcp > 0
                    ? metrics.lcp < 2500
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-slate-400'
                }
              >
                {metrics.lcp > 0 ? `${metrics.lcp.toFixed(0)}ms` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">FID:</span>
              <span
                className={
                  metrics.fid > 0
                    ? metrics.fid < 100
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-slate-400'
                }
              >
                {metrics.fid > 0 ? `${metrics.fid.toFixed(0)}ms` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">CLS:</span>
              <span
                className={
                  metrics.cls > 0
                    ? metrics.cls < 0.1
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-slate-400'
                }
              >
                {metrics.cls > 0 ? metrics.cls.toFixed(3) : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">TTFB:</span>
              <span
                className={
                  metrics.ttfb > 0
                    ? metrics.ttfb < 600
                      ? 'text-green-600'
                      : 'text-red-600'
                    : 'text-slate-400'
                }
              >
                {metrics.ttfb > 0 ? `${metrics.ttfb.toFixed(0)}ms` : 'N/A'}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              💡 Interagis avec la page pour collecter FID et CLS
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
