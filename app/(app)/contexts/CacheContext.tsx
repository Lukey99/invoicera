import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { useCache } from '../hooks/useCache';

interface CacheContextType {
  cache: ReturnType<typeof useCache>;
}

const CacheContext = createContext<CacheContextType | undefined>(undefined);

interface CacheProviderProps {
  children: ReactNode;
  ttl?: number;
  maxSize?: number;
}

export const CacheProvider = ({
  children,
  ttl = 5 * 60 * 1000,
  maxSize = 100,
}: CacheProviderProps) => {
  const cache = useCache({ ttl, maxSize });

  const value = useMemo(
    () => ({
      cache,
    }),
    [cache]
  );

  return <CacheContext.Provider value={value}>{children}</CacheContext.Provider>;
};

export const useCacheContext = () => {
  const context = useContext(CacheContext);
  if (context === undefined) {
    throw new Error('useCacheContext must be used within a CacheProvider');
  }
  return context;
};
