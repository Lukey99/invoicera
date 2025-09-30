import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { useGlobalPerformance, usePerformanceMeasurement } from '../hooks/useGlobalPerformance';

interface PerformanceContextType {
  globalPerformance: ReturnType<typeof useGlobalPerformance>;
  performanceMeasurement: ReturnType<typeof usePerformanceMeasurement>;
}

const PerformanceContext = createContext<PerformanceContextType | undefined>(undefined);

interface PerformanceProviderProps {
  children: ReactNode;
}

export const PerformanceProvider = ({ children }: PerformanceProviderProps) => {
  const globalPerformance = useGlobalPerformance();
  const performanceMeasurement = usePerformanceMeasurement();

  const value = useMemo(() => ({
    globalPerformance,
    performanceMeasurement,
  }), [globalPerformance, performanceMeasurement]);

  return (
    <PerformanceContext.Provider value={value}>
      {children}
    </PerformanceContext.Provider>
  );
};

export const usePerformanceContext = () => {
  const context = useContext(PerformanceContext);
  if (context === undefined) {
    throw new Error('usePerformanceContext must be used within a PerformanceProvider');
  }
  return context;
};