import React, { memo, useEffect, useState } from 'react';
import { useResourcePreloader } from '../hooks/useResourcePreloader';
import LoadingSpinner from './LoadingSpinner';

interface ResourcePreloaderProps {
  resources: Array<{
    type: 'image' | 'script' | 'data';
    src: string;
    priority?: 'high' | 'low';
    fetcher?: () => Promise<any>;
  }>;
  onComplete?: () => void;
  onError?: (error: string, resource: string) => void;
  showProgress?: boolean;
  className?: string;
}

const ResourcePreloader = memo<ResourcePreloaderProps>(
  ({ resources, onComplete, onError, showProgress = true, className = '' }) => {
    const { preloadImage, preloadScript, preloadData, preloadedResources } = useResourcePreloader();
    const [progress, setProgress] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);

    useEffect(() => {
      const preloadAllResources = async () => {
        const promises = resources.map(async resource => {
          try {
            switch (resource.type) {
              case 'image':
                await preloadImage(resource.src, { priority: resource.priority });
                break;
              case 'script':
                await preloadScript(resource.src, { priority: resource.priority });
                break;
              case 'data':
                if (resource.fetcher) {
                  await preloadData(resource.src, resource.fetcher, {
                    priority: resource.priority,
                  });
                }
                break;
            }
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            setErrors(prev => [...prev, `${resource.src}: ${errorMessage}`]);
            onError?.(errorMessage, resource.src);
          }
        });

        await Promise.allSettled(promises);
        setIsComplete(true);
        onComplete?.();
      };

      preloadAllResources();
    }, [resources, preloadImage, preloadScript, preloadData, onComplete, onError]);

    useEffect(() => {
      if (preloadedResources.length > 0) {
        const loadedCount = preloadedResources.filter(([, result]) => result.loaded).length;
        const newProgress = (loadedCount / resources.length) * 100;
        setProgress(newProgress);
      }
    }, [preloadedResources, resources.length]);

    if (!showProgress) {
      return null;
    }

    return (
      <div
        className={`fixed inset-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm z-50 flex items-center justify-center ${className}`}
      >
        <div className="text-center">
          <LoadingSpinner size="lg" text="Chargement des ressources..." />

          <div className="mt-4 w-64 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {Math.round(progress)}% chargé
          </p>

          {errors.length > 0 && (
            <div className="mt-4 text-left">
              <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">
                Erreurs de chargement:
              </p>
              <ul className="text-xs text-red-500 dark:text-red-400 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {isComplete && (
            <p className="mt-4 text-sm text-green-600 dark:text-green-400">✓ Chargement terminé</p>
          )}
        </div>
      </div>
    );
  }
);

ResourcePreloader.displayName = 'ResourcePreloader';

export default ResourcePreloader;
