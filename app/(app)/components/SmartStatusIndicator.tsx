'use client';

import React from 'react';
import { DataMode } from '../hooks/useSmartPayments';

interface SmartStatusIndicatorProps {
  mode: DataMode;
  isConnected: boolean;
  lastUpdate: Date | null;
  nextUpdate: Date | null;
  cacheHit: boolean;
  retryCount: number;
  className?: string;
  showDetails?: boolean;
}

/**
 * 🎯 Composant d'indicateur de statut intelligent
 * Affiche l'état de la connexion et des données de manière adaptative
 */
export default function SmartStatusIndicator({
  mode,
  isConnected,
  lastUpdate,
  nextUpdate,
  cacheHit,
  retryCount,
  className = '',
  showDetails = true,
}: SmartStatusIndicatorProps) {
  
  // Configuration des modes
  const modeConfig = {
    realtime: {
      icon: '🟢',
      text: 'Temps réel',
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      borderColor: 'border-green-200 dark:border-green-800',
      animation: 'animate-pulse',
      description: 'Données mises à jour en temps réel',
    },
    polling: {
      icon: '🟡',
      text: 'Actualisation automatique',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      borderColor: 'border-blue-200 dark:border-blue-800',
      animation: '',
      description: 'Données mises à jour périodiquement',
    },
    offline: {
      icon: '🔴',
      text: 'Mode hors ligne',
      color: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      borderColor: 'border-red-200 dark:border-red-800',
      animation: 'animate-bounce',
      description: 'Données du cache local',
    },
    error: {
      icon: '⚠️',
      text: 'Erreur de connexion',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      borderColor: 'border-orange-200 dark:border-orange-800',
      animation: 'animate-pulse',
      description: 'Tentative de reconnexion...',
    },
  };

  const config = modeConfig[mode];

  // Formater le temps
  const formatTime = (date: Date | null): string => {
    if (!date) return 'Jamais';
    
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);

    if (diffSeconds < 60) {
      return `Il y a ${diffSeconds}s`;
    } else if (diffMinutes < 60) {
      return `Il y a ${diffMinutes}min`;
    } else if (diffHours < 24) {
      return `Il y a ${diffHours}h`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  // Formater le temps jusqu'à la prochaine mise à jour
  const formatNextUpdate = (date: Date | null): string => {
    if (!date) return 'Inconnu';
    
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);

    if (diffSeconds <= 0) {
      return 'Maintenant';
    } else if (diffSeconds < 60) {
      return `Dans ${diffSeconds}s`;
    } else if (diffMinutes < 60) {
      return `Dans ${diffMinutes}min`;
    } else {
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  return (
    <div className={`${className}`}>
      {/* Indicateur principal */}
      <div className={`
        inline-flex items-center gap-2 px-3 py-2 rounded-lg border
        ${config.bgColor} ${config.borderColor} ${config.color}
        transition-all duration-300 ease-in-out
        hover:shadow-md hover:scale-105
      `}>
        {/* Icône avec animation */}
        <span className={`text-lg ${config.animation}`}>
          {config.icon}
        </span>
        
        {/* Texte principal */}
        <span className="font-medium text-sm">
          {config.text}
        </span>

        {/* Indicateur de cache */}
        {cacheHit && (
          <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
            Cache
          </span>
        )}

        {/* Indicateur de retry */}
        {retryCount > 0 && (
          <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-600 px-2 py-1 rounded-full">
            Retry {retryCount}
          </span>
        )}
      </div>

      {/* Détails (optionnels) */}
      {showDetails && (
        <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
          {/* Description */}
          <div className="flex items-center gap-2">
            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
            <span>{config.description}</span>
          </div>

          {/* Dernière mise à jour */}
          <div className="flex items-center gap-2">
            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
            <span>Dernière MAJ: {formatTime(lastUpdate)}</span>
          </div>

          {/* Prochaine mise à jour */}
          {nextUpdate && mode !== 'offline' && mode !== 'error' && (
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
              <span>Prochaine MAJ: {formatNextUpdate(nextUpdate)}</span>
            </div>
          )}

          {/* Statut de connexion */}
          <div className="flex items-center gap-2">
            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
            <span>
              Connexion: {isConnected ? (
                <span className="text-green-600 font-medium">Active</span>
              ) : (
                <span className="text-red-600 font-medium">Inactive</span>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
