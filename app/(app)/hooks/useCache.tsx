import { useRef, useCallback, useMemo } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

interface CacheOptions {
  ttl?: number; // Default TTL in milliseconds
  maxSize?: number; // Maximum number of entries
}

export const useCache = <T,>(options: CacheOptions = {}) => {
  const cache = useRef<Map<string, CacheEntry<T>>>(new Map());
  const { ttl = 5 * 60 * 1000, maxSize = 100 } = options; // 5 minutes default TTL

  const isExpired = useCallback((entry: CacheEntry<T>): boolean => {
    return Date.now() - entry.timestamp > entry.ttl;
  }, []);

  const get = useCallback(
    (key: string): T | null => {
      const entry = cache.current.get(key);

      if (!entry) {
        return null;
      }

      if (isExpired(entry)) {
        cache.current.delete(key);
        return null;
      }

      return entry.data;
    },
    [isExpired]
  );

  const set = useCallback(
    (key: string, data: T, customTtl?: number): void => {
      // Remove oldest entries if cache is full
      if (cache.current.size >= maxSize) {
        const firstKey = cache.current.keys().next().value;
        if (firstKey) {
          cache.current.delete(firstKey);
        }
      }

      cache.current.set(key, {
        data,
        timestamp: Date.now(),
        ttl: customTtl || ttl,
      });
    },
    [ttl, maxSize]
  );

  const remove = useCallback((key: string): void => {
    cache.current.delete(key);
  }, []);

  const clear = useCallback((): void => {
    cache.current.clear();
  }, []);

  const has = useCallback(
    (key: string): boolean => {
      const entry = cache.current.get(key);
      return entry ? !isExpired(entry) : false;
    },
    [isExpired]
  );

  const size = useMemo(() => cache.current.size, [cache.current.size]);

  const keys = useMemo(() => Array.from(cache.current.keys()), [cache.current.size]);

  return {
    get,
    set,
    remove,
    clear,
    has,
    size,
    keys,
  };
};

// Hook spécialisé pour le cache de données API
export const useApiCache = <T,>(ttl: number = 5 * 60 * 1000) => {
  const cache = useCache<T>({ ttl, maxSize: 50 });

  const getCachedData = useCallback(
    (key: string, fetcher: () => Promise<T>): Promise<T> => {
      const cached = cache.get(key);

      if (cached) {
        return Promise.resolve(cached);
      }

      return fetcher().then(data => {
        cache.set(key, data);
        return data;
      });
    },
    [cache]
  );

  return {
    ...cache,
    getCachedData,
  };
};
