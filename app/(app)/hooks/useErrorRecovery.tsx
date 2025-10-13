'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface ErrorRecoveryState {
  isInDegradedMode: boolean;
  errorCount: number;
  lastError: Error | null;
  recoveryAttempts: number;
  isRecovering: boolean;
}

interface UseErrorRecoveryOptions {
  maxErrors?: number;
  maxRecoveryAttempts?: number;
  recoveryDelay?: number;
  autoRecovery?: boolean;
  onDegradedMode?: (reason: string) => void;
  onRecovery?: () => void;
  onError?: (error: Error) => void;
}

/**
 * 🎯 Hook pour la gestion de la récupération d'erreurs
 * Gère le mode dégradé et les tentatives de récupération automatique
 */
export function useErrorRecovery(options: UseErrorRecoveryOptions = {}) {
  const {
    maxErrors = 3,
    maxRecoveryAttempts = 5,
    recoveryDelay = 5000,
    autoRecovery = true,
    onDegradedMode,
    onRecovery,
    onError,
  } = options;

  const [state, setState] = useState<ErrorRecoveryState>({
    isInDegradedMode: false,
    errorCount: 0,
    lastError: null,
    recoveryAttempts: 0,
    isRecovering: false,
  });

  const recoveryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const errorHistoryRef = useRef<Error[]>([]);

  // Enregistrer une erreur
  const recordError = useCallback((error: Error) => {
    console.error('ErrorRecovery: Erreur enregistrée:', error);
    
    errorHistoryRef.current.push(error);
    
    setState(prev => {
      const newErrorCount = prev.errorCount + 1;
      const shouldEnterDegradedMode = newErrorCount >= maxErrors;
      
      if (shouldEnterDegradedMode && !prev.isInDegradedMode) {
        const reason = `Trop d'erreurs (${newErrorCount}/${maxErrors})`;
        onDegradedMode?.(reason);
      }
      
      return {
        ...prev,
        errorCount: newErrorCount,
        lastError: error,
        isInDegradedMode: shouldEnterDegradedMode,
      };
    });

    onError?.(error);
  }, [maxErrors, onDegradedMode, onError]);

  // Réinitialiser les erreurs
  const resetErrors = useCallback(() => {
    setState(prev => ({
      ...prev,
      errorCount: 0,
      lastError: null,
      recoveryAttempts: 0,
      isRecovering: false,
    }));
    errorHistoryRef.current = [];
  }, []);

  // Entrer en mode dégradé
  const enterDegradedMode = useCallback((reason: string) => {
    setState(prev => ({
      ...prev,
      isInDegradedMode: true,
    }));
    onDegradedMode?.(reason);
  }, [onDegradedMode]);

  // Sortir du mode dégradé
  const exitDegradedMode = useCallback(() => {
    setState(prev => ({
      ...prev,
      isInDegradedMode: false,
      recoveryAttempts: 0,
      isRecovering: false,
    }));
    onRecovery?.();
  }, [onRecovery]);

  // Tenter la récupération
  const attemptRecovery = useCallback(async (recoveryFunction?: () => Promise<boolean>) => {
    if (state.isRecovering || state.recoveryAttempts >= maxRecoveryAttempts) {
      return false;
    }

    setState(prev => ({
      ...prev,
      isRecovering: true,
      recoveryAttempts: prev.recoveryAttempts + 1,
    }));

    try {
      let success = false;
      
      if (recoveryFunction) {
        success = await recoveryFunction();
      } else {
        // Récupération par défaut : attendre et réinitialiser
        await new Promise(resolve => setTimeout(resolve, recoveryDelay));
        success = true;
      }

      if (success) {
        exitDegradedMode();
        resetErrors();
        return true;
      } else {
        throw new Error('Récupération échouée');
      }
    } catch (error) {
      console.error('ErrorRecovery: Échec de la récupération:', error);
      
      setState(prev => ({
        ...prev,
        isRecovering: false,
      }));

      // Si on a atteint le maximum de tentatives, rester en mode dégradé
      if (state.recoveryAttempts >= maxRecoveryAttempts) {
        console.warn('ErrorRecovery: Maximum de tentatives de récupération atteint');
      }
      
      return false;
    }
  }, [state.isRecovering, state.recoveryAttempts, maxRecoveryAttempts, recoveryDelay, exitDegradedMode, resetErrors]);

  // Récupération automatique
  useEffect(() => {
    if (autoRecovery && state.isInDegradedMode && !state.isRecovering) {
      if (recoveryTimeoutRef.current) {
        clearTimeout(recoveryTimeoutRef.current);
      }

      recoveryTimeoutRef.current = setTimeout(() => {
        attemptRecovery();
      }, recoveryDelay);
    }

    return () => {
      if (recoveryTimeoutRef.current) {
        clearTimeout(recoveryTimeoutRef.current);
      }
    };
  }, [autoRecovery, state.isInDegradedMode, state.isRecovering, recoveryDelay, attemptRecovery]);

  // Nettoyage
  useEffect(() => {
    return () => {
      if (recoveryTimeoutRef.current) {
        clearTimeout(recoveryTimeoutRef.current);
      }
    };
  }, []);

  // Obtenir l'historique des erreurs
  const getErrorHistory = useCallback(() => {
    return [...errorHistoryRef.current];
  }, []);

  // Obtenir les statistiques d'erreur
  const getErrorStats = useCallback(() => {
    const history = errorHistoryRef.current;
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    return {
      totalErrors: history.length,
      errorsLastHour: history.filter(e => (e as any).timestamp && (e as any).timestamp > oneHourAgo).length,
      errorsLastDay: history.filter(e => (e as any).timestamp && (e as any).timestamp > oneDayAgo).length,
      mostCommonError: history.length > 0 ? 
        history.reduce((a, b) => a.message === b.message ? a : b) : null,
      lastErrorTime: history.length > 0 ? 
        Math.max(...history.map(e => (e as any).timestamp || 0)) : null,
    };
  }, []);

  // Forcer la récupération
  const forceRecovery = useCallback(async (recoveryFunction?: () => Promise<boolean>) => {
    setState(prev => ({
      ...prev,
      recoveryAttempts: 0,
    }));
    return await attemptRecovery(recoveryFunction);
  }, [attemptRecovery]);

  return {
    // État
    ...state,
    
    // Actions
    recordError,
    resetErrors,
    enterDegradedMode,
    exitDegradedMode,
    attemptRecovery,
    forceRecovery,
    
    // Utilitaires
    getErrorHistory,
    getErrorStats,
  };
}
