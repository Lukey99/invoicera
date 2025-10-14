'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../../lib/types/database';

type Payment = Database['public']['Tables']['payments']['Row'];

interface RealtimeNotification {
  id: string;
  type: 'payment_success' | 'payment_failed' | 'payment_updated';
  payment: Payment;
  timestamp: string;
}

interface UseRealtimeNotificationsReturn {
  notifications: RealtimeNotification[];
  addNotification: (notification: Omit<RealtimeNotification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
  isConnected: boolean;
}

export function useRealtimeNotifications(): UseRealtimeNotificationsReturn {
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Ajouter une notification
  const addNotification = useCallback((notification: Omit<RealtimeNotification, 'id' | 'timestamp'>) => {
    const newNotification: RealtimeNotification = {
      ...notification,
      id: `notification-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
    };
    
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  // Supprimer une notification
  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  // Effacer toutes les notifications
  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Écouter les changements de paiements en temps réel
  useEffect(() => {
    console.log('🔔 Configuration des notifications Realtime...');

    const channel = supabase
      .channel('payments_notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          const payment = payload.new as Payment;
          console.log('🎉 Nouveau paiement détecté:', payment);
          
          // Créer une notification basée sur le statut
          const notificationType = payment.status === 'succeeded' 
            ? 'payment_success' 
            : payment.status === 'failed' 
            ? 'payment_failed' 
            : 'payment_updated';
          
          addNotification({
            type: notificationType,
            payment: payment,
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          const payment = payload.new as Payment;
          console.log('🔄 Paiement mis à jour:', payment);
          
          addNotification({
            type: 'payment_updated',
            payment: payment,
          });
        }
      )
      .subscribe((status) => {
        console.log('📡 Statut des notifications Realtime:', status);
        setIsConnected(status === 'SUBSCRIBED');
        
        if (status === 'SUBSCRIBED') {
          console.log('✅ Notifications Realtime activées !');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Erreur de connexion notifications Realtime');
        }
      });

    return () => {
      console.log('🔌 Fermeture des notifications Realtime...');
      supabase.removeChannel(channel);
    };
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
    isConnected,
  };
}
