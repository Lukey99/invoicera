'use client';
import { useEffect, useState } from 'react';

interface ServiceWorkerState {
  isSupported: boolean;
  isInstalled: boolean;
  isUpdated: boolean;
  registration: ServiceWorkerRegistration | null;
  error: string | null;
}

export function useServiceWorker() {
  const [state, setState] = useState<ServiceWorkerState>({
    isSupported: false,
    isInstalled: false,
    isUpdated: false,
    registration: null,
    error: null,
  });

  useEffect(() => {
    // Vérifier si le Service Worker est supporté
    if (!('serviceWorker' in navigator)) {
      setState(prev => ({ ...prev, isSupported: false }));
      return;
    }

    setState(prev => ({ ...prev, isSupported: true }));

    // Enregistrer le Service Worker
    navigator.serviceWorker
      .register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered:', registration);

        setState(prev => ({
          ...prev,
          isInstalled: true,
          registration,
        }));

        // Vérifier s'il y a une mise à jour
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed') {
                if (navigator.serviceWorker.controller) {
                  // Nouvelle version disponible
                  setState(prev => ({ ...prev, isUpdated: true }));
                } else {
                  // Première installation
                  console.log('Service Worker installed for the first time');
                }
              }
            });
          }
        });
      })
      .catch(error => {
        console.error('Service Worker registration failed:', error);
        setState(prev => ({
          ...prev,
          error: error.message,
          isInstalled: false,
        }));
      });

    // Écouter les changements d'état
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.location.reload();
    });
  }, []);

  const updateServiceWorker = () => {
    if (state.registration?.waiting) {
      state.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  };

  const unregisterServiceWorker = () => {
    if (state.registration) {
      state.registration.unregister();
      setState(prev => ({
        ...prev,
        isInstalled: false,
        registration: null,
      }));
    }
  };

  return {
    ...state,
    updateServiceWorker,
    unregisterServiceWorker,
  };
}
