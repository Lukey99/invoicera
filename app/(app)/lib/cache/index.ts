// Système de cache global optimisé
export { useCache, useApiCache } from '../../hooks/useCache';
export {
  useOptimizedState,
  useValidatedState,
  useDebouncedState,
  usePersistedState,
} from '../../hooks/useOptimizedState';

// Configuration du cache
export interface CacheConfig {
  defaultTTL: number;
  maxSize: number;
  enablePersistence: boolean;
  enableCompression: boolean;
  enableEncryption: boolean;
}

// Configuration par défaut
export const defaultCacheConfig: CacheConfig = {
  defaultTTL: 5 * 60 * 1000, // 5 minutes
  maxSize: 100,
  enablePersistence: true,
  enableCompression: false,
  enableEncryption: false,
};
