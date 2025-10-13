'use client';

import React from 'react';
import MetricCard from './MetricCard';

interface DegradedModeProps {
  isActive: boolean;
  reason: string;
  fallbackData?: any;
  onRetry?: () => void;
  onDismiss?: () => void;
}

/**
 * 🎯 Composant pour le mode dégradé
 * Affiche une interface simplifiée quand le système principal est indisponible
 */
export default function DegradedMode({
  isActive,
  reason,
  fallbackData,
  onRetry,
  onDismiss,
}: DegradedModeProps) {
  if (!isActive) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6">
        {/* En-tête */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Mode Dégradé Activé
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Le système fonctionne avec des fonctionnalités limitées
            </p>
          </div>
        </div>

        {/* Raison */}
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="text-orange-600 dark:text-orange-400 text-lg">ℹ️</span>
            <div>
              <h3 className="font-medium text-orange-800 dark:text-orange-200 mb-1">
                Raison de l'activation
              </h3>
              <p className="text-orange-700 dark:text-orange-300 text-sm">
                {reason}
              </p>
            </div>
          </div>
        </div>

        {/* Fonctionnalités disponibles */}
        <div className="mb-6">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
            Fonctionnalités disponibles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-green-600 dark:text-green-400">✅</span>
              <span className="text-sm text-green-800 dark:text-green-200">
                Données du cache local
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-green-600 dark:text-green-400">✅</span>
              <span className="text-sm text-green-800 dark:text-green-200">
                Interface de base
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <span className="text-red-600 dark:text-red-400">❌</span>
              <span className="text-sm text-red-800 dark:text-red-200">
                Mises à jour temps réel
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <span className="text-red-600 dark:text-red-400">❌</span>
              <span className="text-sm text-red-800 dark:text-red-200">
                Synchronisation Stripe
              </span>
            </div>
          </div>
        </div>

        {/* Données de fallback */}
        {fallbackData && (
          <div className="mb-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
              Données disponibles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <MetricCard
                title="Paiements (Cache)"
                value={fallbackData.totalPayments || 0}
                icon="💳"
                color="blue"
                description="Données du cache local"
              />
              <MetricCard
                title="Montant Total"
                value={fallbackData.totalAmount ? 
                  new Intl.NumberFormat('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(fallbackData.totalAmount / 100) : 'N/A'
                }
                icon="💰"
                color="green"
                description="Données du cache local"
              />
              <MetricCard
                title="Dernière MAJ"
                value={fallbackData.lastUpdate ? 
                  new Date(fallbackData.lastUpdate).toLocaleString('fr-FR') : 'Inconnue'
                }
                icon="⏰"
                color="orange"
                description="Données du cache local"
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Le système tentera de se reconnecter automatiquement
          </div>
          
          <div className="flex items-center gap-3">
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                Ignorer
              </button>
            )}
            
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Réessayer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
