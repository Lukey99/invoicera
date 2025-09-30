import { useState, useCallback } from 'react';

interface ErrorState {
  hasError: boolean;
  error: string | null;
  errorId: string | null;
}

interface UseErrorHandlerReturn {
  errorState: ErrorState;
  handleError: (error: Error | string, context?: string) => void;
  clearError: () => void;
  resetErrorState: () => void;
}

export const useErrorHandler = (): UseErrorHandlerReturn => {
  const [errorState, setErrorState] = useState<ErrorState>({
    hasError: false,
    error: null,
    errorId: null,
  });

  const handleError = useCallback((error: Error | string, context?: string) => {
    const errorMessage = typeof error === 'string' ? error : error.message;
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.error(`[${context || 'Unknown'}] Error:`, errorMessage);
    
    setErrorState({
      hasError: true,
      error: errorMessage,
      errorId,
    });

    // Auto-clear error after 5 seconds
    setTimeout(() => {
      setErrorState(prev => ({
        ...prev,
        hasError: false,
        error: null,
        errorId: null,
      }));
    }, 5000);
  }, []);

  const clearError = useCallback(() => {
    setErrorState(prev => ({
      ...prev,
      hasError: false,
      error: null,
      errorId: null,
    }));
  }, []);

  const resetErrorState = useCallback(() => {
    setErrorState({
      hasError: false,
      error: null,
      errorId: null,
    });
  }, []);

  return {
    errorState,
    handleError,
    clearError,
    resetErrorState,
  };
};
