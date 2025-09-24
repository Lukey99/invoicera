'use client';
import React, { useEffect } from 'react';

interface ResourcePreloaderProps {
  resources: Array<{
    href: string;
    as: 'script' | 'style' | 'image' | 'font' | 'fetch';
    type?: string;
    crossOrigin?: 'anonymous' | 'use-credentials';
  }>;
  priority?: 'high' | 'low';
}

export default function ResourcePreloader({ resources, priority = 'low' }: ResourcePreloaderProps) {
  useEffect(() => {
    const preloadResources = () => {
      resources.forEach(({ href, as, type, crossOrigin }) => {
        // Vérifier si la ressource n'est pas déjà préchargée
        const existingLink = document.querySelector(`link[href="${href}"]`);
        if (existingLink) return;

        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = href;
        link.as = as;

        if (type) link.type = type;
        if (crossOrigin) link.crossOrigin = crossOrigin;

        // Ajouter la priorité
        if (priority === 'high') {
          link.setAttribute('fetchpriority', 'high');
        }

        document.head.appendChild(link);
      });
    };

    // Précharger immédiatement si priorité haute
    if (priority === 'high') {
      preloadResources();
    } else {
      // Attendre que la page soit chargée pour les ressources de priorité basse
      if (document.readyState === 'complete') {
        preloadResources();
      } else {
        window.addEventListener('load', preloadResources);
        return () => window.removeEventListener('load', preloadResources);
      }
    }
  }, [resources, priority]);

  return null;
}

// Hook pour précharger des ressources dynamiquement
export function useResourcePreloader() {
  const preloadResource = React.useCallback(
    (
      href: string,
      as: 'script' | 'style' | 'image' | 'font' | 'fetch',
      options?: { type?: string; crossOrigin?: 'anonymous' | 'use-credentials' }
    ) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = href;
      link.as = as;

      if (options?.type) link.type = options.type;
      if (options?.crossOrigin) link.crossOrigin = options.crossOrigin;

      document.head.appendChild(link);
    },
    []
  );

  const preloadImage = React.useCallback((src: string) => {
    const img = new Image();
    img.src = src;
  }, []);

  const preloadScript = React.useCallback((src: string) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  return { preloadResource, preloadImage, preloadScript };
}
