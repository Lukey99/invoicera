'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UserActivityState {
  isActive: boolean;
  lastActivity: Date | null;
  idleTime: number; // en millisecondes
  isIdle: boolean;
}

interface UseUserActivityOptions {
  idleThreshold?: number; // seuil d'inactivité en millisecondes (défaut: 5 minutes)
  activityEvents?: string[]; // événements à écouter
  debounceMs?: number; // délai de debounce en millisecondes
}

/**
 * 🎯 Hook pour détecter l'activité utilisateur
 * Détecte les interactions utilisateur et calcule le temps d'inactivité
 */
export function useUserActivity(options: UseUserActivityOptions = {}) {
  const {
    idleThreshold = 5 * 60 * 1000, // 5 minutes par défaut
    activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'],
    debounceMs = 1000, // 1 seconde de debounce
  } = options;

  const [state, setState] = useState<UserActivityState>({
    isActive: true,
    lastActivity: new Date(),
    idleTime: 0,
    isIdle: false,
  });

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<Date>(new Date());
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fonction pour mettre à jour l'activité avec debounce
  const updateActivity = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      const now = new Date();
      lastActivityRef.current = now;

      setState(prev => {
        const idleTime = now.getTime() - lastActivityRef.current.getTime();
        const isIdle = idleTime > idleThreshold;

        return {
          isActive: !isIdle,
          lastActivity: now,
          idleTime,
          isIdle,
        };
      });
    }, debounceMs);
  }, [idleThreshold, debounceMs]);

  // Fonction pour vérifier l'inactivité
  const checkIdle = useCallback(() => {
    const now = new Date();
    const idleTime = now.getTime() - lastActivityRef.current.getTime();
    const isIdle = idleTime > idleThreshold;

    setState(prev => ({
      ...prev,
      idleTime,
      isIdle,
      isActive: !isIdle,
    }));
  }, [idleThreshold]);

  // Effet pour gérer les événements d'activité
  useEffect(() => {
    const handleActivity = () => {
      updateActivity();
    };

    // Ajouter les listeners d'événements
    activityEvents.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true });
    });

    // Vérifier l'inactivité toutes les 30 secondes
    const idleInterval = setInterval(checkIdle, 30 * 1000);

    return () => {
      // Nettoyer les listeners
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
      
      // Nettoyer les timeouts
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (debounceTimeoutRef.current) clearTimeout(debounceTimeoutRef.current);
      if (idleInterval) clearInterval(idleInterval);
    };
  }, [activityEvents, updateActivity, checkIdle]);

  // Fonction pour forcer l'activation
  const forceActive = useCallback(() => {
    const now = new Date();
    lastActivityRef.current = now;
    
    setState({
      isActive: true,
      lastActivity: now,
      idleTime: 0,
      isIdle: false,
    });
  }, []);

  // Fonction pour forcer l'inactivité (pour les tests)
  const forceIdle = useCallback(() => {
    const pastTime = new Date(Date.now() - idleThreshold - 1000);
    lastActivityRef.current = pastTime;
    
    setState({
      isActive: false,
      lastActivity: pastTime,
      idleTime: idleThreshold + 1000,
      isIdle: true,
    });
  }, [idleThreshold]);

  return {
    ...state,
    forceActive,
    forceIdle,
  };
}
