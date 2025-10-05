import { useState, useEffect, useCallback, useRef } from 'react';

interface PreloadOptions {
  priority?: 'high' | 'low';
  timeout?: number;
  retries?: number;
}

interface PreloadResult {
  loaded: boolean;
  error: string | null;
  progress: number;
}

export const useResourcePreloader = () => {
  const [preloadedResources, setPreloadedResources] = useState<Map<string, PreloadResult>>(
    new Map()
  );
  const preloadPromises = useRef<Map<string, Promise<void>>>(new Map());

  const preloadImage = useCallback(
    async (src: string, options: PreloadOptions = {}): Promise<PreloadResult> => {
      const { priority = 'low', timeout = 10000, retries = 3 } = options;

      if (preloadedResources.has(src)) {
        return preloadedResources.get(src)!;
      }

      const preloadPromise = new Promise<void>((resolve, reject) => {
        const img = new Image();
        let retryCount = 0;

        const attemptLoad = () => {
          img.onload = () => {
            setPreloadedResources(
              prev =>
                new Map(
                  prev.set(src, {
                    loaded: true,
                    error: null,
                    progress: 100,
                  })
                )
            );
            resolve();
          };

          img.onerror = () => {
            retryCount++;
            if (retryCount < retries) {
              setTimeout(attemptLoad, 1000 * retryCount);
            } else {
              setPreloadedResources(
                prev =>
                  new Map(
                    prev.set(src, {
                      loaded: false,
                      error: 'Failed to load image',
                      progress: 0,
                    })
                  )
              );
              reject(new Error('Failed to load image'));
            }
          };

          img.src = src;
        };

        attemptLoad();

        // Timeout
        setTimeout(() => {
          if (!img.complete) {
            setPreloadedResources(
              prev =>
                new Map(
                  prev.set(src, {
                    loaded: false,
                    error: 'Timeout',
                    progress: 0,
                  })
                )
            );
            reject(new Error('Timeout'));
          }
        }, timeout);
      });

      preloadPromises.current.set(src, preloadPromise);

      try {
        await preloadPromise;
        return preloadedResources.get(src)!;
      } catch (error) {
        return {
          loaded: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          progress: 0,
        };
      }
    },
    [preloadedResources]
  );

  const preloadScript = useCallback(
    async (src: string, options: PreloadOptions = {}): Promise<PreloadResult> => {
      const { priority = 'low', timeout = 10000 } = options;

      if (preloadedResources.has(src)) {
        return preloadedResources.get(src)!;
      }

      const preloadPromise = new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = priority === 'low';


        script.onerror = () => {
          setPreloadedResources(
            prev =>
              new Map(
                prev.set(src, {
                  loaded: false,
                  error: 'Failed to load script',
                  progress: 0,
                })
              )
          );
          reject(new Error('Failed to load script'));
        };

        document.head.appendChild(script);

        // Timeout
        const timeoutId = setTimeout(() => {
          setPreloadedResources(
            prev =>
              new Map(
                prev.set(src, {
                  loaded: false,
                  error: 'Timeout',
                  progress: 0,
                })
              )
          );
          reject(new Error('Timeout'));
        }, timeout);

        // Clear timeout when script loads successfully
        script.onload = () => {
          clearTimeout(timeoutId);
          setPreloadedResources(
            prev =>
              new Map(
                prev.set(src, {
                  loaded: true,
                  error: null,
                  progress: 100,
                })
              )
          );
          resolve();
        };
      });

      preloadPromises.current.set(src, preloadPromise);

      try {
        await preloadPromise;
        return preloadedResources.get(src)!;
      } catch (error) {
        return {
          loaded: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          progress: 0,
        };
      }
    },
    [preloadedResources]
  );

  const preloadData = useCallback(
    async <T,>(
      key: string,
      fetcher: () => Promise<T>,
      options: PreloadOptions = {}
    ): Promise<PreloadResult> => {
      const { timeout = 10000 } = options;

      if (preloadedResources.has(key)) {
        return preloadedResources.get(key)!;
      }

      const preloadPromise = new Promise<void>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          setPreloadedResources(
            prev =>
              new Map(
                prev.set(key, {
                  loaded: false,
                  error: 'Timeout',
                  progress: 0,
                })
              )
          );
          reject(new Error('Timeout'));
        }, timeout);

        fetcher()
          .then(() => {
            clearTimeout(timeoutId);
            setPreloadedResources(
              prev =>
                new Map(
                  prev.set(key, {
                    loaded: true,
                    error: null,
                    progress: 100,
                  })
                )
            );
            resolve();
          })
          .catch(error => {
            clearTimeout(timeoutId);
            setPreloadedResources(
              prev =>
                new Map(
                  prev.set(key, {
                    loaded: false,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    progress: 0,
                  })
                )
            );
            reject(error);
          });
      });

      preloadPromises.current.set(key, preloadPromise);

      try {
        await preloadPromise;
        return preloadedResources.get(key)!;
      } catch (error) {
        return {
          loaded: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          progress: 0,
        };
      }
    },
    [preloadedResources]
  );

  const isPreloaded = useCallback(
    (src: string): boolean => {
      return preloadedResources.get(src)?.loaded || false;
    },
    [preloadedResources]
  );

  const getPreloadStatus = useCallback(
    (src: string): PreloadResult | null => {
      return preloadedResources.get(src) || null;
    },
    [preloadedResources]
  );

  const clearPreloadedResources = useCallback(() => {
    setPreloadedResources(new Map());
    preloadPromises.current.clear();
  }, []);

  return {
    preloadImage,
    preloadScript,
    preloadData,
    isPreloaded,
    getPreloadStatus,
    clearPreloadedResources,
    preloadedResources: Array.from(preloadedResources.entries()),
  };
};
