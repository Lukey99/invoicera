// Système de monitoring global intégré
export { analytics, useAnalytics } from './analytics';
export { performanceMonitor, usePerformanceMonitoring } from './performance';
export { errorTracker, useErrorTracking } from './errorTracking';
export { globalMonitoring, useGlobalMonitoring } from './global';

// Configuration globale
export interface MonitoringConfig {
  enableAnalytics: boolean;
  enablePerformance: boolean;
  enableErrorTracking: boolean;
  enableMemoryTracking: boolean;
  enableRenderTracking: boolean;
  sampleRate: number;
  debugMode: boolean;
}

// Configuration par défaut
export const defaultMonitoringConfig: MonitoringConfig = {
  enableAnalytics: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production',
  enablePerformance: process.env.NODE_ENV === 'development',
  enableErrorTracking: true,
  enableMemoryTracking: process.env.NODE_ENV === 'development',
  enableRenderTracking: process.env.NODE_ENV === 'development',
  sampleRate: process.env.NODE_ENV === 'development' ? 1.0 : 0.1,
  debugMode: process.env.NODE_ENV === 'development',
};
