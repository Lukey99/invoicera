'use client';

import { useState, useEffect } from 'react';

interface MetricsNotificationProps {
  newPaymentsCount: number;
  showNotification: boolean;
  onClose: () => void;
}

export default function MetricsNotification({ 
  newPaymentsCount, 
  showNotification, 
  onClose 
}: MetricsNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (showNotification && newPaymentsCount > 0) {
      setIsVisible(true);
      
      // Auto-hide après 5 secondes
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Attendre la fin de l'animation
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [showNotification, newPaymentsCount, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right-5 duration-300">
      <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-700 rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <span className="text-green-600 dark:text-green-400 text-sm font-bold">
                {newPaymentsCount}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Nouvelle{newPaymentsCount > 1 ? 's' : ''} facture{newPaymentsCount > 1 ? 's' : ''} !
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Les métriques ont été mises à jour
            </p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <span className="sr-only">Fermer</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
