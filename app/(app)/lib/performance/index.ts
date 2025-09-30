// Système de monitoring des performances global
export {
  usePerformance,
  useExpensiveCalculation,
  useDebounce,
  useThrottle,
} from '../../hooks/usePerformance';
export { useGlobalPerformance, usePerformanceMeasurement } from '../../hooks/useGlobalPerformance';
export { useResourcePreloader } from '../../hooks/useResourcePreloader';

// Configuration des performances
export interface PerformanceConfig {
  enableMonitoring: boolean;
  enableRenderTracking: boolean;
  enableMemoryTracking: boolean;
  enableApiTracking: boolean;
  enableUserActionTracking: boolean;
  sampleRate: number;
  maxRecords: number;
}

// Configuration par défaut
export const defaultPerformanceConfig: PerformanceConfig = {
  enableMonitoring: process.env.NODE_ENV === 'development',
  enableRenderTracking: true,
  enableMemoryTracking: true,
  enableApiTracking: true,
  enableUserActionTracking: true,
  sampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
  maxRecords: 1000,
};
