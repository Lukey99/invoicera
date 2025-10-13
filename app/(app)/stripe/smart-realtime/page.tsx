'use client';

import React, { useState } from 'react';
import { useSmartPayments } from '../../hooks/useSmartPayments';
import SmartStatusIndicator from '../../components/SmartStatusIndicator';
import MetricCard from '../../components/MetricCard';
import { useToast } from '../../hooks/useToast';

/**
 * 🎯 Page de démonstration du système Smart Real-time
 * Montre toutes les fonctionnalités en action
 */
export default function SmartRealtimePage() {
  const [showDetails, setShowDetails] = useState(true);
  const [enableRealtime, setEnableRealtime] = useState(true);
  const [enablePolling, setEnablePolling] = useState(true);
  const [enableCache, setEnableCache] = useState(true);
  const [enableNotifications, setEnableNotifications] = useState(true);
  const [customInterval, setCustomInterval] = useState<number | null>(null);

  const {
    data: payments,
    loading,
    error,
    mode,
    lastUpdate,
    nextUpdate,
    cacheHit,
    retryCount,
    isConnected,
    metrics,
    refetch,
    clearCache,
    forceMode,
    userActivity,
    pageVisibility,
    onlineStatus,
  } = useSmartPayments({
    enableRealtime,
    enablePolling,
    enableCache,
    enableNotifications,
    customPollingInterval: customInterval || undefined,
  });

  const { ToastContainer } = useToast();

  // Formater les montants
  const formatAmount = (amount: number, currency: string = 'eur') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  // Obtenir la couleur du statut
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'succeeded': return 'green';
      case 'pending': return 'orange';
      case 'failed': return 'red';
      default: return 'blue';
    }
  };

  // Obtenir l'icône du statut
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
      <ToastContainer />
      
      <div className="max-w-7xl mx-auto space-y-8">
        {/* En-tête */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                🚀 Smart Real-time Dashboard
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Système intelligent d'actualisation des paiements Stripe
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                {showDetails ? 'Masquer détails' : 'Afficher détails'}
              </button>
              
              <button
                onClick={refetch}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Chargement...' : 'Actualiser'}
              </button>
            </div>
          </div>

          {/* Indicateur de statut principal */}
          <SmartStatusIndicator
            mode={mode}
            isConnected={isConnected}
            lastUpdate={lastUpdate}
            nextUpdate={nextUpdate}
            cacheHit={cacheHit}
            retryCount={retryCount}
            showDetails={showDetails}
            className="mb-6"
          />
        </div>

        {/* Contrôles */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
            🎛️ Contrôles
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Mode temps réel */}
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <input
                type="checkbox"
                checked={enableRealtime}
                onChange={(e) => setEnableRealtime(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Temps réel
              </span>
            </label>

            {/* Mode polling */}
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <input
                type="checkbox"
                checked={enablePolling}
                onChange={(e) => setEnablePolling(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Polling
              </span>
            </label>

            {/* Cache */}
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <input
                type="checkbox"
                checked={enableCache}
                onChange={(e) => setEnableCache(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Cache
              </span>
            </label>

            {/* Notifications */}
            <label className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <input
                type="checkbox"
                checked={enableNotifications}
                onChange={(e) => setEnableNotifications(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Notifications
              </span>
            </label>
          </div>

          {/* Intervalle personnalisé */}
          <div className="mt-4 flex items-center gap-4">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Intervalle personnalisé (ms):
            </label>
            <input
              type="number"
              value={customInterval || ''}
              onChange={(e) => setCustomInterval(e.target.value ? parseInt(e.target.value) : null)}
              placeholder="30000"
              className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
            <button
              onClick={() => setCustomInterval(null)}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center gap-4">
            <button
              onClick={clearCache}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              Vider le cache
            </button>
            
            <select
              value={mode}
              onChange={(e) => forceMode(e.target.value as any)}
              className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="realtime">Temps réel</option>
              <option value="polling">Polling</option>
              <option value="offline">Hors ligne</option>
              <option value="error">Erreur</option>
            </select>
          </div>
        </div>

        {/* Métriques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Paiements"
            value={metrics.totalPayments}
            icon="💳"
            color="blue"
            trend={{
              value: 12,
              direction: 'up',
            }}
          />
          
          <MetricCard
            title="Montant Total"
            value={formatAmount(metrics.totalAmount)}
            icon="💰"
            color="green"
            trend={{
              value: 8,
              direction: 'up',
            }}
          />
          
          <MetricCard
            title="Taux de Succès"
            value={`${metrics.successRate.toFixed(1)}%`}
            icon="📈"
            color="purple"
            trend={{
              value: 5,
              direction: 'up',
            }}
          />
          
          <MetricCard
            title="Dernière MAJ"
            value={metrics.lastUpdateTime ? `${metrics.lastUpdateTime}s` : 'Jamais'}
            icon="⏰"
            color="orange"
          />
        </div>

        {/* Détails techniques */}
        {showDetails && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* État des hooks */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                🔧 État des Hooks
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Activité utilisateur
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    userActivity.isActive 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {userActivity.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Visibilité page
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    pageVisibility.isVisible 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {pageVisibility.isVisible ? 'Visible' : 'Masquée'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Connexion réseau
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    onlineStatus.isOnline 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {onlineStatus.isOnline ? 'En ligne' : 'Hors ligne'}
                  </span>
                </div>
              </div>
            </div>

            {/* Métriques du cache */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                📊 Métriques du Cache
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Taille du cache
                  </span>
                  <span className="text-sm font-mono text-slate-600 dark:text-slate-400">
                    {metrics.cacheSize} entrées
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Prochaine MAJ
                  </span>
                  <span className="text-sm font-mono text-slate-600 dark:text-slate-400">
                    {metrics.nextUpdateTime ? `${metrics.nextUpdateTime}s` : 'N/A'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Mode actuel
                  </span>
                  <span className="text-sm font-mono text-slate-600 dark:text-slate-400">
                    {mode}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Liste des paiements */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            💳 Paiements Récents
          </h3>
          
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-slate-600 dark:text-slate-400">Chargement...</span>
            </div>
          )}
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
              <div className="flex items-center">
                <span className="text-red-600 dark:text-red-400 mr-2">❌</span>
                <span className="text-red-800 dark:text-red-200 font-medium">Erreur:</span>
                <span className="text-red-700 dark:text-red-300 ml-2">{error}</span>
              </div>
            </div>
          )}
          
          {!loading && !error && payments.length === 0 && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              Aucun paiement trouvé
            </div>
          )}
          
          {!loading && !error && payments.length > 0 && (
            <div className="space-y-3">
              {payments.slice(0, 10).map((payment) => (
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
          )}
        </div>
      </div>
    </div>
  );
}
