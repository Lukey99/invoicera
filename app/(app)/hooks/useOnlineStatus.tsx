'use client';

import { useState, useEffect, useCallback } from 'react';

interface OnlineStatusState {
  isOnline: boolean;
  isOffline: boolean;
  lastOnlineChange: Date | null;
  connectionType?: string;
}

/**
 * 🎯 Hook pour détecter le statut de connexion
 * Détecte si l'utilisateur est en ligne ou hors ligne
 */
export function useOnlineStatus() {
  const [state, setState] = useState<OnlineStatusState>(() => {
    // Vérifier si on est côté client
    if (typeof window === 'undefined') {
      return {
        isOnline: true, // Valeur par défaut côté serveur
        isOffline: false,
        lastOnlineChange: new Date(),
      };
    }
    
    return {
      isOnline: navigator.onLine,
      isOffline: !navigator.onLine,
      lastOnlineChange: new Date(),
    };
  });

  const handleOnline = useCallback(() => {
    const now = new Date();
    setState(prev => ({
      ...prev,
      isOnline: true,
      isOffline: false,
      lastOnlineChange: now,
    }));
  }, []);

  const handleOffline = useCallback(() => {
    const now = new Date();
    setState(prev => ({
      ...prev,
      isOnline: false,
      isOffline: true,
      lastOnlineChange: now,
    }));
  }, []);

  useEffect(() => {
    // Vérifier si on est côté client
    if (typeof window === 'undefined') return;

    // Vérifier le statut initial
    const isOnline = navigator.onLine;
    const isOffline = !navigator.onLine;

    setState(prev => ({
      ...prev,
      isOnline,
      isOffline,
    }));

    // Ajouter les listeners pour les changements de statut
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  // Fonction pour forcer le statut en ligne (pour les tests)
  const forceOnline = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOnline: true,
      isOffline: false,
      lastOnlineChange: new Date(),
    }));
  }, []);

  // Fonction pour forcer le statut hors ligne (pour les tests)
  const forceOffline = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOnline: false,
      isOffline: true,
      lastOnlineChange: new Date(),
    }));
  }, []);

  return {
    ...state,
    forceOnline,
    forceOffline,
  };
}
