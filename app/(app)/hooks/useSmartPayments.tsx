'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useUserActivity } from './useUserActivity';
import { usePageVisibility } from './usePageVisibility';
import { useOnlineStatus } from './useOnlineStatus';
import { useToast } from './useToast';

// Types pour les données de paiement
export interface PaymentData {
  id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  customer: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
}

// Types pour les modes de récupération
export type DataMode = 'realtime' | 'polling' | 'offline' | 'error';

// Types pour les stratégies de cache
export interface CacheStrategy {
  ttl: number; // Time to live en millisecondes
  maxRetries: number;
  backoffMultiplier: number;
}

// Configuration des stratégies de cache
const CACHE_STRATEGIES: Record<string, CacheStrategy> = {
  critical: {
    ttl: 0, // Pas de cache pour les données critiques
    maxRetries: 5,
    backoffMultiplier: 2,
  },
  important: {
    ttl: 30 * 1000, // 30 secondes
    maxRetries: 3,
    backoffMultiplier: 1.5,
  },
  secondary: {
    ttl: 5 * 60 * 1000, // 5 minutes
    maxRetries: 2,
    backoffMultiplier: 1.2,
  },
};

// Configuration des intervalles de polling
const POLLING_INTERVALS = {
  active: 10 * 1000, // 10 secondes quand actif
  normal: 30 * 1000, // 30 secondes en mode normal
  idle: 5 * 60 * 1000, // 5 minutes quand inactif
  offline: 0, // Pas de polling hors ligne
};

interface UseSmartPaymentsOptions {
  enableRealtime?: boolean;
  enablePolling?: boolean;
  enableCache?: boolean;
  enableNotifications?: boolean;
  customPollingInterval?: number;
  cacheStrategy?: keyof typeof CACHE_STRATEGIES;
}

interface SmartPaymentsState {
  data: PaymentData[];
  loading: boolean;
  error: string | null;
  mode: DataMode;
  lastUpdate: Date | null;
  nextUpdate: Date | null;
  cacheHit: boolean;
  retryCount: number;
  isConnected: boolean;
}

/**
 * 🎯 Hook intelligent pour la gestion des paiements
 * S'adapte automatiquement selon l'activité utilisateur et la connectivité
 */
export function useSmartPayments(options: UseSmartPaymentsOptions = {}) {
  const {
    enableRealtime = true,
    enablePolling = true,
    enableCache = true,
    enableNotifications = true,
    customPollingInterval,
    cacheStrategy = 'important',
  } = options;

  // Hooks de base
  const { isActive, isIdle, lastActivity } = useUserActivity();
  const { isVisible } = usePageVisibility();
  const { isOnline } = useOnlineStatus();
  const { success, error: showError, info } = useToast();

  // État principal
  const [state, setState] = useState<SmartPaymentsState>({
    data: [],
    loading: true,
    error: null,
    mode: 'polling',
    lastUpdate: null,
    nextUpdate: null,
    cacheHit: false,
    retryCount: 0,
    isConnected: false,
  });

  // Refs pour la gestion des timers et du cache
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const cacheRef = useRef<Map<string, { data: PaymentData[]; timestamp: number }>>(new Map());
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sseRef = useRef<EventSource | null>(null);

  // Configuration de la stratégie de cache
  const strategy = CACHE_STRATEGIES[cacheStrategy];

  // Déterminer le mode de récupération des données
  const determineMode = useCallback((): DataMode => {
    if (!isOnline) return 'offline';
    if (state.error) return 'error';
    if (enableRealtime && isActive && isVisible) return 'realtime';
    if (enablePolling) return 'polling';
    return 'offline';
  }, [isOnline, state.error, enableRealtime, isActive, isVisible, enablePolling]);

  // Déterminer l'intervalle de polling
  const getPollingInterval = useCallback((): number => {
    if (customPollingInterval) return customPollingInterval;
    if (!isOnline) return POLLING_INTERVALS.offline;
    if (isActive && isVisible) return POLLING_INTERVALS.active;
    if (isIdle) return POLLING_INTERVALS.idle;
    return POLLING_INTERVALS.normal;
  }, [customPollingInterval, isOnline, isActive, isVisible, isIdle]);

  // Vérifier si les données sont en cache et valides
  const getCachedData = useCallback((key: string): PaymentData[] | null => {
    if (!enableCache) return null;
    
    const cached = cacheRef.current.get(key);
    if (!cached) return null;

    const now = Date.now();
    const isExpired = now - cached.timestamp > strategy.ttl;
    
    if (isExpired) {
      cacheRef.current.delete(key);
      return null;
    }

    return cached.data;
  }, [enableCache, strategy.ttl]);

  // Mettre en cache les données
  const setCachedData = useCallback((key: string, data: PaymentData[]) => {
    if (!enableCache) return;
    
    cacheRef.current.set(key, {
      data,
      timestamp: Date.now(),
    });
  }, [enableCache]);

  // Récupérer les données depuis l'API
  const fetchData = useCallback(async (useCache = true): Promise<PaymentData[]> => {
    const cacheKey = 'payments';
    
    // Vérifier le cache d'abord
    if (useCache) {
      const cachedData = getCachedData(cacheKey);
      if (cachedData) {
        setState(prev => ({ ...prev, cacheHit: true }));
        return cachedData;
      }
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null, cacheHit: false }));

      const response = await fetch('/api/stripe/payments');
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const result = await response.json();
      const payments: PaymentData[] = result.payments || [];

      console.log('🎯 useSmartPayments: Données récupérées:', {
        success: result.success,
        count: payments.length,
        firstPayment: payments[0],
        timestamp: result.timestamp
      });

      // Mettre en cache les données
      setCachedData(cacheKey, payments);

      setState(prev => ({
        ...prev,
        data: payments,
        loading: false,
        lastUpdate: new Date(),
        retryCount: 0,
        isConnected: true,
      }));

      return payments;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue';
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
        retryCount: prev.retryCount + 1,
        isConnected: false,
      }));

      // Essayer de récupérer les données du cache en cas d'erreur
      const cachedData = getCachedData(cacheKey);
      if (cachedData) {
        setState(prev => ({
          ...prev,
          data: cachedData,
          error: `Données du cache (${errorMessage})`,
        }));
        return cachedData;
      }

      throw err;
    }
  }, [getCachedData, setCachedData]);

  // Gérer les erreurs avec retry avec backoff exponentiel
  const handleError = useCallback((error: Error) => {
    const { retryCount } = state;
    const maxRetries = strategy.maxRetries;
    
    if (retryCount < maxRetries) {
      const backoffDelay = 1000 * Math.pow(strategy.backoffMultiplier, retryCount);
      
      retryTimeoutRef.current = setTimeout(() => {
        fetchData(false);
      }, backoffDelay);

      setState(prev => ({
        ...prev,
        error: `Tentative ${retryCount + 1}/${maxRetries}: ${error.message}`,
      }));

      if (enableNotifications) {
        info(`Nouvelle tentative dans ${Math.round(backoffDelay / 1000)}s`);
      }
    } else {
      setState(prev => ({
        ...prev,
        error: `Échec après ${maxRetries} tentatives: ${error.message}`,
        mode: 'error',
      }));

      if (enableNotifications) {
        showError('Impossible de récupérer les données', 'Veuillez vérifier votre connexion');
      }
    }
  }, [state.retryCount, strategy, fetchData, enableNotifications, info, showError]);

  // Démarrer le polling
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    const interval = getPollingInterval();
    if (interval <= 0) return;

    const nextUpdate = new Date(Date.now() + interval);
    setState(prev => ({ ...prev, nextUpdate }));

    pollingIntervalRef.current = setInterval(async () => {
      try {
        await fetchData();
      } catch (err) {
        handleError(err as Error);
      }
    }, interval);
  }, [getPollingInterval, fetchData, handleError]);

  // Arrêter le polling
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setState(prev => ({ ...prev, nextUpdate: null }));
  }, []);

  // Démarrer les Server-Sent Events
  const startSSE = useCallback(() => {
    if (sseRef.current) {
      sseRef.current.close();
    }

    try {
      const sse = new EventSource('/api/stripe/sse');
      sseRef.current = sse;

      sse.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'payment_update') {
            setState(prev => ({
              ...prev,
              data: data.payments,
              lastUpdate: new Date(),
              isConnected: true,
            }));

            if (enableNotifications) {
              success('Nouveau paiement reçu', `€${data.amount} de ${data.customer}`);
            }
          }
        } catch (err) {
          console.error('Erreur parsing SSE:', err);
        }
      };

      sse.onerror = (err) => {
        console.error('Erreur SSE:', err);
        setState(prev => ({ ...prev, isConnected: false }));
      };

      sse.onopen = () => {
        setState(prev => ({ ...prev, isConnected: true }));
      };
    } catch (err) {
      console.error('Erreur création SSE:', err);
    }
  }, [enableNotifications, success]);

  // Arrêter les Server-Sent Events
  const stopSSE = useCallback(() => {
    if (sseRef.current) {
      sseRef.current.close();
      sseRef.current = null;
    }
  }, []);

  // Mettre à jour le mode et les stratégies
  useEffect(() => {
    const newMode = determineMode();
    setState(prev => ({ ...prev, mode: newMode }));

    // Arrêter toutes les stratégies précédentes
    stopPolling();
    stopSSE();

    // Démarrer la nouvelle stratégie
    switch (newMode) {
      case 'realtime':
        if (enableRealtime) {
          startSSE();
          startPolling(); // Fallback polling
        }
        break;
      case 'polling':
        if (enablePolling) {
          startPolling();
        }
        break;
      case 'offline':
        // Utiliser les données du cache
        const cachedData = getCachedData('payments');
        if (cachedData) {
          setState(prev => ({
            ...prev,
            data: cachedData,
            error: 'Mode hors ligne - données du cache',
          }));
        }
        break;
      case 'error':
        // Ne rien faire, attendre une action manuelle
        break;
    }
  }, [determineMode, enableRealtime, enablePolling, startSSE, startPolling, stopSSE, stopPolling, getCachedData]);

  // Chargement initial
  useEffect(() => {
    fetchData();
  }, []);

  // Nettoyage
  useEffect(() => {
    return () => {
      stopPolling();
      stopSSE();
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [stopPolling, stopSSE]);

  // Fonctions publiques
  const refetch = useCallback(() => {
    fetchData(false);
  }, [fetchData]);

  const clearCache = useCallback(() => {
    cacheRef.current.clear();
    setState(prev => ({ ...prev, cacheHit: false }));
  }, []);

  const forceMode = useCallback((mode: DataMode) => {
    setState(prev => ({ ...prev, mode }));
  }, []);

  // Métriques calculées
  const metrics = useMemo(() => {
    const { data, lastUpdate, nextUpdate } = state;
    
    return {
      totalPayments: data.length,
      totalAmount: data.reduce((sum, payment) => sum + payment.amount, 0),
      successRate: data.length > 0 ? (data.filter(p => p.status === 'succeeded').length / data.length) * 100 : 0,
      lastUpdateTime: lastUpdate ? Math.round((Date.now() - lastUpdate.getTime()) / 1000) : null,
      nextUpdateTime: nextUpdate ? Math.round((nextUpdate.getTime() - Date.now()) / 1000) : null,
      cacheSize: cacheRef.current.size,
    };
  }, [state]);

  return {
    // État
    ...state,
    
    // Métriques
    metrics,
    
    // Actions
    refetch,
    clearCache,
    forceMode,
    
    // Hooks de base (pour debug)
    userActivity: { isActive, isIdle, lastActivity },
    pageVisibility: { isVisible },
    onlineStatus: { isOnline },
  };
}
