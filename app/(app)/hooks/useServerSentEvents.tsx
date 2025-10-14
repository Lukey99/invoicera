'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SSEState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  lastMessage: any;
  messageCount: number;
}

interface UseServerSentEventsOptions {
  url: string;
  events?: string[];
  autoConnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

/**
 * 🎯 Hook pour gérer les Server-Sent Events
 * Gère la connexion, la reconnexion et les événements
 */
export function useServerSentEvents(options: UseServerSentEventsOptions) {
  const {
    url,
    events = ['initial_data', 'payment_update', 'ping', 'error'],
    autoConnect = true,
    reconnectInterval = 5000,
    maxReconnectAttempts = 5,
  } = options;

  const [state, setState] = useState<SSEState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    lastMessage: null,
    messageCount: 0,
  });

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const isMountedRef = useRef(true);

  // Fonction pour se connecter
  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    if (!isMountedRef.current) return;

    setState(prev => ({
      ...prev,
      isConnecting: true,
      error: null,
    }));

    try {
      const eventSource = new EventSource(url);
      eventSourceRef.current = eventSource;

      // Gestion de l'ouverture de connexion
      eventSource.onopen = () => {
        if (!isMountedRef.current) return;
        
        console.log('🔗 SSE: Connexion établie');
        setState(prev => ({
          ...prev,
          isConnected: true,
          isConnecting: false,
          error: null,
        }));
        reconnectAttemptsRef.current = 0;
      };

      // Gestion des messages
      eventSource.onmessage = (event) => {
        if (!isMountedRef.current) return;
        
        try {
          const data = JSON.parse(event.data);
          setState(prev => ({
            ...prev,
            lastMessage: data,
            messageCount: prev.messageCount + 1,
          }));
        } catch (error) {
          console.error('Erreur parsing message SSE:', error);
        }
      };

      // Gestion des événements spécifiques
      events.forEach(eventName => {
        eventSource.addEventListener(eventName, (event) => {
          if (!isMountedRef.current) return;
          
          try {
            const data = JSON.parse(event.data);
            setState(prev => ({
              ...prev,
              lastMessage: { type: eventName, data },
              messageCount: prev.messageCount + 1,
            }));
          } catch (error) {
            console.error(`Erreur parsing événement ${eventName}:`, error);
          }
        });
      });

      // Gestion des erreurs
      eventSource.onerror = (error) => {
        if (!isMountedRef.current) return;
        
        console.error('Erreur SSE:', error);
        
        setState(prev => ({
          ...prev,
          isConnected: false,
          isConnecting: false,
          error: 'Erreur de connexion SSE',
        }));

        // Tentative de reconnexion
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++;
          console.log(`🔄 SSE: Tentative de reconnexion ${reconnectAttemptsRef.current}/${maxReconnectAttempts}`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMountedRef.current) {
              connect();
            }
          }, reconnectInterval);
        } else {
          console.error('SSE: Maximum de tentatives de reconnexion atteint');
          setState(prev => ({
            ...prev,
            error: 'Impossible de se reconnecter',
          }));
        }
      };

    } catch (error) {
      console.error('Erreur création SSE:', error);
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error instanceof Error ? error.message : 'Erreur de connexion',
      }));
    }
  }, [url, events, reconnectInterval, maxReconnectAttempts]);

  // Fonction pour se déconnecter
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setState(prev => ({
      ...prev,
      isConnected: false,
      isConnecting: false,
    }));
  }, []);

  // Fonction pour forcer la reconnexion
  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    connect();
  }, [disconnect, connect]);

  // Connexion automatique
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      isMountedRef.current = false;
      disconnect();
    };
  }, [autoConnect]); // Supprimer connect et disconnect des dépendances

  // Nettoyage
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      disconnect();
    };
  }, []); // Supprimer disconnect des dépendances

  return {
    ...state,
    connect,
    disconnect,
    reconnect,
  };
}
