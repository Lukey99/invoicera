'use client';

import { useState, useEffect } from 'react';
import { usePayments } from '../hooks/usePayments';
import PaymentsListFallback from './PaymentsListFallback';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { RefreshCw, CreditCard, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface PaymentsListProps {
  className?: string;
  showRecentOnly?: boolean;
  limit?: number;
}

export default function PaymentsList({ 
  className = '', 
  showRecentOnly = false, 
  limit = 10 
}: PaymentsListProps) {
  const { 
    payments, 
    loading, 
    error, 
    refreshPayments, 
    getRecentPayments,
    getPaymentsByStatus 
  } = usePayments();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filtrer les paiements selon les options
  const displayedPayments = showRecentOnly 
    ? getRecentPayments(limit)
    : payments.slice(0, limit);

  // Grouper les paiements par statut
  const succeededPayments = getPaymentsByStatus('succeeded');
  const failedPayments = getPaymentsByStatus('failed');
  const pendingPayments = getPaymentsByStatus('pending');

  const handleRefresh = async () => {
    if (isRefreshing) return; // Éviter les clics multiples
    
    setIsRefreshing(true);
    try {
      await refreshPayments();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'succeeded':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'canceled':
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <CreditCard className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      succeeded: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      canceled: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400',
    };

    return (
      <Badge className={variants[status as keyof typeof variants] || variants.canceled}>
        {status}
      </Badge>
    );
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading && payments.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Paiements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return <PaymentsListFallback className={className} error={error} />;
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Paiements
            {showRecentOnly && (
              <Badge variant="outline" className="ml-2">
                {displayedPayments.length} récents
              </Badge>
            )}
          </CardTitle>
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Statistiques rapides */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {succeededPayments.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Réussis</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {failedPayments.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Échoués</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {pendingPayments.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">En attente</div>
          </div>
        </div>

        {/* Liste des paiements */}
        <div className="space-y-3">
          {displayedPayments.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              Aucun paiement trouvé
            </div>
          ) : (
            displayedPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(payment.status)}
                  <div>
                    <div className="font-medium">
                      {formatAmount(payment.amount, payment.currency)}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(payment.created_at)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusBadge(payment.status)}
                  <div className="text-xs text-gray-400 font-mono">
                    {payment.stripe_payment_intent_id.slice(-8)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
