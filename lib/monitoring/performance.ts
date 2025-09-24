// Performance monitoring utilities
export class PerformanceMonitor {
  private static measurements: Map<string, number> = new Map();

  static startTiming(label: string) {
    this.measurements.set(label, performance.now());
  }

  static endTiming(label: string): number {
    const startTime = this.measurements.get(label);
    if (!startTime) {
      console.warn(`No start time found for label: ${label}`);
      return 0;
    }

    const duration = performance.now() - startTime;
    this.measurements.delete(label);
    return duration;
  }

  static measure<T>(label: string, fn: () => T): T {
    this.startTiming(label);
    const result = fn();
    const duration = this.endTiming(label);

    console.log(`Performance [${label}]: ${duration.toFixed(2)}ms`);
    return result;
  }

  static async measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
    this.startTiming(label);
    const result = await fn();
    const duration = this.endTiming(label);

    console.log(`Performance [${label}]: ${duration.toFixed(2)}ms`);
    return result;
  }

  // Measure component render time
  static measureRender(componentName: string, renderFn: () => void) {
    return this.measure(`render_${componentName}`, renderFn);
  }

  // Measure API call time
  static measureApiCall(endpoint: string, apiCall: () => Promise<unknown>) {
    return this.measureAsync(`api_${endpoint}`, apiCall);
  }
}

// React hook for performance monitoring
export function usePerformanceMonitor() {
  return {
    startTiming: PerformanceMonitor.startTiming.bind(PerformanceMonitor),
    endTiming: PerformanceMonitor.endTiming.bind(PerformanceMonitor),
    measure: PerformanceMonitor.measure.bind(PerformanceMonitor),
    measureAsync: PerformanceMonitor.measureAsync.bind(PerformanceMonitor),
    measureRender: PerformanceMonitor.measureRender.bind(PerformanceMonitor),
    measureApiCall: PerformanceMonitor.measureApiCall.bind(PerformanceMonitor),
  };
}
