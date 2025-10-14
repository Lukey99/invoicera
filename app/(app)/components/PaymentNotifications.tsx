'use client';

import { useState, useEffect } from 'react';
import { useRealtimeNotifications } from '../hooks/useRealtimeNotifications';
import { Card, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle, 
  CreditCard,
  X,
  Bell,
  BellOff
} from 'lucide-react';

interface PaymentNotification {
  id: string;
  type: 'payment_success' | 'payment_failed' | 'payment_updated';
  payment: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  };
  timestamp: string;
}

interface PaymentNotificationsProps {
  className?: string;
  maxNotifications?: number;
  autoHideDelay?: number;
}

export default function PaymentNotifications({
  className = '',
  maxNotifications = 5,
  autoHideDelay = 5000,
}: PaymentNotificationsProps) {
  const [isEnabled, setIsEnabled] = useState(true);
  const { 
    notifications: realtimeNotifications, 
    removeNotification, 
    clearAllNotifications, 
    isConnected 
  } = useRealtimeNotifications();

  // Limiter le nombre de notifications affichées
  const notifications = realtimeNotifications.slice(0, maxNotifications);

  // Auto-hide des notifications après le délai spécifié
  useEffect(() => {
    if (autoHideDelay > 0) {
      notifications.forEach(notification => {
        const timer = setTimeout(() => {
          removeNotification(notification.id);
        }, autoHideDelay);
        
        return () => clearTimeout(timer);
      });
    }
  }, [notifications, autoHideDelay, removeNotification]);


  const getNotificationIcon = (type: PaymentNotification['type']) => {
    switch (type) {
      case 'payment_success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'payment_failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'payment_pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <CreditCard className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationTitle = (type: PaymentNotification['type']) => {
    switch (type) {
      case 'payment_success':
        return 'Paiement réussi';
      case 'payment_failed':
        return 'Paiement échoué';
      case 'payment_pending':
        return 'Paiement en attente';
      default:
        return 'Notification de paiement';
    }
  };

  const getNotificationBadge = (type: PaymentNotification['type']) => {
    const variants = {
      payment_success: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      payment_failed: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
      payment_pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
    };

    return (
      <Badge className={variants[type] || variants.payment_pending}>
        {type.replace('payment_', '')}
      </Badge>
    );
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  if (!isEnabled) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
            <BellOff className="w-4 h-4" />
            <span>Notifications désactivées</span>
            <Button
              onClick={() => setIsEnabled(true)}
              variant="outline"
              size="sm"
              className="ml-2"
            >
              <Bell className="w-4 h-4 mr-1" />
              Activer
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      {/* En-tête avec statut de connexion */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          <span className="font-medium">Notifications de paiement</span>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {isConnected ? 'Connecté' : 'Déconnecté'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <Button
              onClick={clearAllNotifications}
              variant="outline"
              size="sm"
            >
              <X className="w-4 h-4 mr-1" />
              Effacer tout
            </Button>
          )}
          <Button
            onClick={() => setIsEnabled(false)}
            variant="outline"
            size="sm"
          >
            <BellOff className="w-4 h-4 mr-1" />
            Désactiver
          </Button>
        </div>
      </div>

      {/* Liste des notifications */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-center text-gray-500 dark:text-gray-400">
              Aucune notification
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card
              key={notification.id}
              className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">
                          {getNotificationTitle(notification.type)}
                        </h4>
                        {getNotificationBadge(notification.type)}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {formatAmount(notification.payment.amount, notification.payment.currency)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        {formatTime(notification.timestamp)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => removeNotification(notification.id)}
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
