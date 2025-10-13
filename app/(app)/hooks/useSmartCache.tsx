'use client';

import { useCallback, useRef, useEffect } from 'react';

// Types pour le cache
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccess: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface CacheStrategy {
  ttl: number;
  maxSize: number;
  maxAge: number;
  cleanupInterval: number;
}

// Stratégies de cache prédéfinies
export const CACHE_STRATEGIES: Record<string, CacheStrategy> = {
  critical: {
    ttl: 0, // Pas de cache
    maxSize: 10,
    maxAge: 5 * 60 * 1000, // 5 minutes
    cleanupInterval: 30 * 1000, // 30 secondes
  },
  important: {
    ttl: 30 * 1000, // 30 secondes
    maxSize: 50,
    maxAge: 30 * 60 * 1000, // 30 minutes
    cleanupInterval: 60 * 1000, // 1 minute
  },
  secondary: {
    ttl: 5 * 60 * 1000, // 5 minutes
    maxSize: 100,
    maxAge: 2 * 60 * 60 * 1000, // 2 heures
    cleanupInterval: 5 * 60 * 1000, // 5 minutes
  },
  longterm: {
    ttl: 60 * 60 * 1000, // 1 heure
    maxSize: 200,
    maxAge: 24 * 60 * 60 * 1000, // 24 heures
    cleanupInterval: 15 * 60 * 1000, // 15 minutes
  },
};

interface UseSmartCacheOptions {
  strategy?: keyof typeof CACHE_STRATEGIES;
  enableCompression?: boolean;
  enablePersistence?: boolean;
  enableMetrics?: boolean;
}

interface CacheMetrics {
  hits: number;
  misses: number;
  evictions: number;
  size: number;
  hitRate: number;
}

/**
 * 🎯 Hook de cache intelligent
 * Gère le cache avec des stratégies adaptatives et des métriques
 */
export function useSmartCache<T = any>(options: UseSmartCacheOptions = {}) {
  const {
    strategy = 'important',
    enableCompression = false,
    enablePersistence = false,
    enableMetrics = true,
  } = options;

  const cacheRef = useRef<Map<string, CacheEntry<T>>>(new Map());
  const metricsRef = useRef<CacheMetrics>({
    hits: 0,
    misses: 0,
    evictions: 0,
    size: 0,
    hitRate: 0,
  });
  const cleanupIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const config = CACHE_STRATEGIES[strategy];

  // Mettre à jour les métriques
  const updateMetrics = useCallback(() => {
    const metrics = metricsRef.current;
    const total = metrics.hits + metrics.misses;
    metrics.hitRate = total > 0 ? (metrics.hits / total) * 100 : 0;
    metrics.size = cacheRef.current.size;
  }, []);

  // Nettoyer le cache
  const cleanup = useCallback(() => {
    const now = Date.now();
    const entries = Array.from(cacheRef.current.entries());
    let evicted = 0;

    // Supprimer les entrées expirées
    entries.forEach(([key, entry]) => {
      const isExpired = now - entry.timestamp > entry.ttl;
      const isTooOld = now - entry.timestamp > config.maxAge;
      
      if (isExpired || isTooOld) {
        cacheRef.current.delete(key);
        evicted++;
      }
    });

    // Si on dépasse la taille max, supprimer les moins utilisées
    if (cacheRef.current.size > config.maxSize) {
      const sortedEntries = Array.from(cacheRef.current.entries())
        .sort(([, a], [, b]) => {
          // Priorité: critical > high > medium > low
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          const aPriority = priorityOrder[a.priority];
          const bPriority = priorityOrder[b.priority];
          
          if (aPriority !== bPriority) {
            return bPriority - aPriority;
          }
          
          // En cas d'égalité, supprimer les moins récemment accédées
          return a.lastAccess - b.lastAccess;
        });

      const toRemove = sortedEntries.slice(config.maxSize);
      toRemove.forEach(([key]) => {
        cacheRef.current.delete(key);
        evicted++;
      });
    }

    if (evicted > 0) {
      metricsRef.current.evictions += evicted;
      updateMetrics();
    }
  }, [config, updateMetrics]);

  // Démarrer le nettoyage automatique
  useEffect(() => {
    cleanupIntervalRef.current = setInterval(cleanup, config.cleanupInterval);
    return () => {
      if (cleanupIntervalRef.current) {
        clearInterval(cleanupIntervalRef.current);
      }
    };
  }, [cleanup, config.cleanupInterval]);

  // Obtenir une valeur du cache
  const get = useCallback((key: string): T | null => {
    const entry = cacheRef.current.get(key);
    
    if (!entry) {
      metricsRef.current.misses++;
      updateMetrics();
      return null;
    }

    const now = Date.now();
    const isExpired = now - entry.timestamp > entry.ttl;
    
    if (isExpired) {
      cacheRef.current.delete(key);
      metricsRef.current.misses++;
      updateMetrics();
      return null;
    }

    // Mettre à jour les statistiques d'accès
    entry.accessCount++;
    entry.lastAccess = now;
    
    metricsRef.current.hits++;
    updateMetrics();
    
    return entry.data;
  }, [updateMetrics]);

  // Mettre une valeur en cache
  const set = useCallback((
    key: string, 
    data: T, 
    ttl?: number, 
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ): void => {
    const now = Date.now();
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      ttl: ttl ?? config.ttl,
      accessCount: 0,
      lastAccess: now,
      priority,
    };

    cacheRef.current.set(key, entry);
    updateMetrics();
  }, [config.ttl, updateMetrics]);

  // Supprimer une valeur du cache
  const remove = useCallback((key: string): boolean => {
    const deleted = cacheRef.current.delete(key);
    if (deleted) {
      updateMetrics();
    }
    return deleted;
  }, [updateMetrics]);

  // Vérifier si une clé existe dans le cache
  const has = useCallback((key: string): boolean => {
    const entry = cacheRef.current.get(key);
    if (!entry) return false;
    
    const now = Date.now();
    const isExpired = now - entry.timestamp > entry.ttl;
    
    if (isExpired) {
      cacheRef.current.delete(key);
      updateMetrics();
      return false;
    }
    
    return true;
  }, [updateMetrics]);

  // Vider le cache
  const clear = useCallback((): void => {
    cacheRef.current.clear();
    metricsRef.current = {
      hits: 0,
      misses: 0,
      evictions: 0,
      size: 0,
      hitRate: 0,
    };
  }, []);

  // Obtenir les métriques
  const getMetrics = useCallback((): CacheMetrics => {
    updateMetrics();
    return { ...metricsRef.current };
  }, [updateMetrics]);

  // Obtenir les clés du cache
  const keys = useCallback((): string[] => {
    return Array.from(cacheRef.current.keys());
  }, []);

  // Obtenir la taille du cache
  const size = useCallback((): number => {
    return cacheRef.current.size;
  }, []);

  // Forcer le nettoyage
  const forceCleanup = useCallback((): void => {
    cleanup();
  }, [cleanup]);

  // Obtenir des statistiques détaillées
  const getDetailedStats = useCallback(() => {
    const entries = Array.from(cacheRef.current.values());
    const now = Date.now();
    
    const stats = {
      totalEntries: entries.length,
      expiredEntries: entries.filter(e => now - e.timestamp > e.ttl).length,
      priorityDistribution: {
        critical: entries.filter(e => e.priority === 'critical').length,
        high: entries.filter(e => e.priority === 'high').length,
        medium: entries.filter(e => e.priority === 'medium').length,
        low: entries.filter(e => e.priority === 'low').length,
      },
      averageAccessCount: entries.length > 0 
        ? entries.reduce((sum, e) => sum + e.accessCount, 0) / entries.length 
        : 0,
      oldestEntry: entries.length > 0 
        ? Math.min(...entries.map(e => e.timestamp))
        : null,
      newestEntry: entries.length > 0 
        ? Math.max(...entries.map(e => e.timestamp))
        : null,
    };

    return stats;
  }, []);

  return {
    // Opérations de base
    get,
    set,
    remove,
    has,
    clear,
    
    // Utilitaires
    keys,
    size,
    getMetrics,
    getDetailedStats,
    forceCleanup,
    
    // Configuration
    strategy: config,
  };
}
