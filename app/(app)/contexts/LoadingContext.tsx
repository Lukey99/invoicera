import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { useLoadingStates } from '../hooks/useLoadingStates';

interface LoadingContextType {
  loadingStates: ReturnType<typeof useLoadingStates>;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

interface LoadingProviderProps {
  children: ReactNode;
}

export const LoadingProvider = ({ children }: LoadingProviderProps) => {
  const loadingStates = useLoadingStates();

  const value = useMemo(() => ({
    loadingStates,
  }), [loadingStates]);

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoadingContext = () => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoadingContext must be used within a LoadingProvider');
  }
  return context;
};
