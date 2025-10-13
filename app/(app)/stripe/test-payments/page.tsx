'use client';

import React, { useState, useEffect } from 'react';
import MetricCard from '../../components/MetricCard';

/**
 * 🎯 Page de test pour l'endpoint des paiements
 * Vérifie que l'API /api/stripe/payments fonctionne correctement
 */
export default function TestPaymentsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Test de l\'endpoint /api/stripe/payments...');
      
      const response = await fetch('/api/stripe/payments');
      const result = await response.json();
      
      console.log('📊 Résultat de l\'API:', result);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status} - ${result.error}`);
      }
      
      setData(result);
    } catch (err) {
      console.error('❌ Erreur:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const formatAmount = (amount: number, currency: string = 'eur') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'succeeded': return 'green';
      case 'pending': return 'orange';
      case 'failed': return 'red';
      default: return 'blue';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'succeeded': return '✅';
      case 'pending': return '⏳';
      case 'failed': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* En-tête */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                🧪 Test Endpoint Paiements
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Test de l'API /api/stripe/payments
              </p>
            </div>
            
            <button
              onClick={fetchPayments}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Test en cours...' : 'Tester à nouveau'}
            </button>
          </div>

          {/* Statut */}
          <div className="flex items-center gap-4">
            <div className={`px-3 py-2 rounded-lg ${
              loading ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
              error ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
              'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
            }`}>
              {loading ? '⏳ Test en cours...' : 
               error ? '❌ Erreur' : 
               '✅ Succès'}
            </div>
            
            {data && (
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {data.count} paiements trouvés
              </div>
            )}
          </div>
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center">
              <span className="text-red-600 dark:text-red-400 mr-2">❌</span>
              <span className="text-red-800 dark:text-red-200 font-medium">Erreur:</span>
              <span className="text-red-700 dark:text-red-300 ml-2">{error}</span>
            </div>
          </div>
        )}

        {/* Données brutes */}
        {data && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
              📊 Données Brutes de l'API
            </h2>
            
            <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-4 overflow-auto">
              <pre className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Liste des paiements */}
        {data && data.payments && data.payments.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
              💳 Paiements ({data.payments.length})
            </h2>
            
            <div className="space-y-3">
              {data.payments.slice(0, 10).map((payment: any) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{getStatusIcon(payment.status)}</span>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">
                        {payment.customer || 'Client inconnu'}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {payment.id}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {new Date(payment.created_at).toLocaleString('fr-FR')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {formatAmount(payment.amount, payment.currency)}
                    </div>
                    <div className={`text-sm font-medium ${
                      getStatusColor(payment.status) === 'green' ? 'text-green-600 dark:text-green-400' :
                      getStatusColor(payment.status) === 'orange' ? 'text-orange-600 dark:text-orange-400' :
                      getStatusColor(payment.status) === 'red' ? 'text-red-600 dark:text-red-400' :
                      'text-blue-600 dark:text-blue-400'
                    }`}>
                      {payment.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Aucun paiement */}
        {data && data.payments && data.payments.length === 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 text-center">
            <div className="text-6xl mb-4">💳</div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Aucun paiement trouvé
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              L'API fonctionne mais aucun paiement n'a été trouvé dans votre compte Stripe.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
