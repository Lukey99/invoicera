'use client';

import { useState, useEffect, useCallback } from 'react';

interface PageVisibilityState {
  isVisible: boolean;
  isHidden: boolean;
  visibilityChangeCount: number;
  lastVisibilityChange: Date | null;
}

/**
 * 🎯 Hook pour détecter la visibilité de la page
 * Utilise l'API Page Visibility pour détecter si la page est visible
 */
export function usePageVisibility() {
  const [state, setState] = useState<PageVisibilityState>(() => {
    // Vérifier si on est côté client
    if (typeof window === 'undefined') {
      return {
        isVisible: true, // Valeur par défaut côté serveur
        isHidden: false,
        visibilityChangeCount: 0,
        lastVisibilityChange: new Date(),
      };
    }
    
    return {
      isVisible: !document.hidden,
      isHidden: document.hidden,
      visibilityChangeCount: 0,
      lastVisibilityChange: new Date(),
    };
  });

  const handleVisibilityChange = useCallback(() => {
    // Vérifier si on est côté client
    if (typeof window === 'undefined') return;

    const isVisible = !document.hidden;
    const isHidden = document.hidden;
    const now = new Date();

    setState(prev => ({
      isVisible,
      isHidden,
      visibilityChangeCount: prev.visibilityChangeCount + 1,
      lastVisibilityChange: now,
    }));
  }, []);

  useEffect(() => {
    // Vérifier si on est côté client
    if (typeof window === 'undefined') return;

    // Vérifier la visibilité initiale
    const isVisible = !document.hidden;
    const isHidden = document.hidden;

    setState(prev => ({
      ...prev,
      isVisible,
      isHidden,
    }));

    // Ajouter le listener pour les changements de visibilité
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [handleVisibilityChange]);

  // Fonction pour forcer la visibilité (pour les tests)
  const forceVisible = useCallback(() => {
    setState(prev => ({
      ...prev,
      isVisible: true,
      isHidden: false,
      lastVisibilityChange: new Date(),
    }));
  }, []);

  // Fonction pour forcer la masquage (pour les tests)
  const forceHidden = useCallback(() => {
    setState(prev => ({
      ...prev,
      isVisible: false,
      isHidden: true,
      lastVisibilityChange: new Date(),
    }));
  }, []);

  return {
    ...state,
    forceVisible,
    forceHidden,
  };
}
