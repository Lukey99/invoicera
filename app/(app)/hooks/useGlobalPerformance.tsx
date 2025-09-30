import { useEffect, useRef, useState, useCallback } from 'react';

interface PerformanceMetrics {
  fps: number;
  memoryUsage: number;
  renderTime: number;
  componentCount: number;
}

interface UseGlobalPerformanceReturn {
  metrics: PerformanceMetrics;
  isMonitoring: boolean;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  resetMetrics: () => void;
}

export const useGlobalPerformance = (): UseGlobalPerformanceReturn => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    memoryUsage: 0,
    renderTime: 0,
    componentCount: 0,
  });
  
  const [isMonitoring, setIsMonitoring] = useState(false);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const animationFrameId = useRef<number>();
  const componentCount = useRef(0);

  const measurePerformance = useCallback(() => {
    if (!isMonitoring) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - lastTime.current;
    
    frameCount.current++;
    
    if (deltaTime >= 1000) { // Update every second
      const fps = Math.round((frameCount.current * 1000) / deltaTime);
      
      // Memory usage (if available)
      const memoryUsage = (performance as any).memory 
        ? (performance as any).memory.usedJSHeapSize / 1024 / 1024 // MB
        : 0;

      setMetrics(prev => ({
        ...prev,
        fps,
        memoryUsage,
        componentCount: componentCount.current,
      }));

      frameCount.current = 0;
      lastTime.current = currentTime;
    }

    animationFrameId.current = requestAnimationFrame(measurePerformance);
  }, [isMonitoring]);

  const startMonitoring = useCallback(() => {
    if (isMonitoring) return;
    
    setIsMonitoring(true);
    frameCount.current = 0;
    lastTime.current = performance.now();
    measurePerformance();
  }, [isMonitoring, measurePerformance]);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
  }, []);

  const resetMetrics = useCallback(() => {
    setMetrics({
      fps: 0,
      memoryUsage: 0,
      renderTime: 0,
      componentCount: 0,
    });
    frameCount.current = 0;
    componentCount.current = 0;
  }, []);

  // Track component renders
  useEffect(() => {
    componentCount.current++;
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  return {
    metrics,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    resetMetrics,
  };
};

// Hook pour mesurer les performances d'une fonction spécifique
export const usePerformanceMeasurement = () => {
  const measurements = useRef<Map<string, number[]>>(new Map());

  const measure = useCallback(async <T,>(
    name: string,
    fn: () => Promise<T> | T
  ): Promise<T> => {
    const startTime = performance.now();
    
    try {
      const result = await fn();
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (!measurements.current.has(name)) {
        measurements.current.set(name, []);
      }
      
      const times = measurements.current.get(name)!;
      times.push(duration);
      
      // Keep only last 100 measurements
      if (times.length > 100) {
        times.splice(0, times.length - 100);
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
      }
      
      return result;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      console.error(`[Performance] ${name} failed after ${duration.toFixed(2)}ms:`, error);
      throw error;
    }
  }, []);

  const getAverageTime = useCallback((name: string): number => {
    const times = measurements.current.get(name);
    if (!times || times.length === 0) return 0;
    
    return times.reduce((sum, time) => sum + time, 0) / times.length;
  }, []);

  const getStats = useCallback(() => {
    const stats: Record<string, { average: number; min: number; max: number; count: number }> = {};
    
    measurements.current.forEach((times, name) => {
      if (times.length > 0) {
        stats[name] = {
          average: times.reduce((sum, time) => sum + time, 0) / times.length,
          min: Math.min(...times),
          max: Math.max(...times),
          count: times.length,
        };
      }
    });
    
    return stats;
  }, []);

  return {
    measure,
    getAverageTime,
    getStats,
  };
};
