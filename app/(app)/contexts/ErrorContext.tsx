import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { useErrorHandler } from '../hooks/useErrorHandler';

interface ErrorContextType {
  errorHandler: ReturnType<typeof useErrorHandler>;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

interface ErrorProviderProps {
  children: ReactNode;
}

export const ErrorProvider = ({ children }: ErrorProviderProps) => {
  const errorHandler = useErrorHandler();

  const value = useMemo(() => ({
    errorHandler,
  }), [errorHandler]);

  return (
    <ErrorContext.Provider value={value}>
      {children}
    </ErrorContext.Provider>
  );
};

export const useErrorContext = () => {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error('useErrorContext must be used within an ErrorProvider');
  }
  return context;
};
