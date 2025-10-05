import { useCallback, useMemo, useRef, useEffect, useState } from 'react';

interface PerformanceMetrics {
  renderCount: number;
  lastRenderTime: number;
  averageRenderTime: number;
}

export const usePerformance = (componentName: string) => {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);
  const startTime = useRef<number>(0);

  useEffect(() => {
    startTime.current = performance.now();
  });

  useEffect(() => {
    const endTime = performance.now();
    const renderTime = endTime - startTime.current;

    renderCount.current += 1;
    renderTimes.current.push(renderTime);

    // Keep only last 10 render times for average calculation
    if (renderTimes.current.length > 10) {
      renderTimes.current = renderTimes.current.slice(-10);
    }
  });

  const metrics: PerformanceMetrics = useMemo(() => {
    const averageRenderTime =
      renderTimes.current.length > 0
        ? renderTimes.current.reduce((sum, time) => sum + time, 0) / renderTimes.current.length
        : 0;

    return {
      renderCount: renderCount.current,
      lastRenderTime: renderTimes.current[renderTimes.current.length - 1] || 0,
      averageRenderTime,
    };
  }, [renderCount.current]);

  const logPerformance = useCallback(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] ${componentName}:`, metrics);
    }
  }, [componentName, metrics]);

  return {
    metrics,
    logPerformance,
  };
};

// Hook pour mémoriser des calculs coûteux
export const useExpensiveCalculation = <T,>(
  calculation: () => T,
  dependencies: React.DependencyList
): T => {
  return useMemo(() => {
    const startTime = performance.now();
    const result = calculation();
    const endTime = performance.now();

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Performance] Expensive calculation took ${endTime - startTime}ms`);
    }

    return result;
  }, dependencies);
};

// Hook pour debounce
export const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook pour throttle
export const useThrottle = <T,>(value: T, limit: number): T => {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastRan = useRef<number>(Date.now());

  useEffect(() => {
    if (Date.now() - lastRan.current >= limit) {
      setThrottledValue(value);
      lastRan.current = Date.now();
    } else {
      const timer = setTimeout(
        () => {
          setThrottledValue(value);
          lastRan.current = Date.now();
        },
        limit - (Date.now() - lastRan.current)
      );

      return () => clearTimeout(timer);
    }
  }, [value, limit]);

  return throttledValue;
};
