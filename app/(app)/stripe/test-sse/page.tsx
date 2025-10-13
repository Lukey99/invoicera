'use client';

import React, { useState } from 'react';
import { useServerSentEvents } from '../../hooks/useServerSentEvents';

/**
 * 🎯 Page de test pour les Server-Sent Events
 * Teste la connexion SSE et affiche les messages en temps réel
 */
export default function TestSSEPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);

  const {
    isConnected,
    isConnecting,
    error,
    lastMessage,
    messageCount,
    connect,
    disconnect,
    reconnect,
  } = useServerSentEvents({
    url: '/api/stripe/sse',
    events: ['initial_data', 'payment_update', 'ping', 'error'],
    autoConnect: true,
    reconnectInterval: 3000,
    maxReconnectAttempts: 5,
  });

  // Ajouter les messages à la liste
  React.useEffect(() => {
    if (lastMessage) {
      setMessages(prev => [
        ...prev.slice(-49), // Garder seulement les 50 derniers messages
        {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          ...lastMessage,
        }
      ]);
    }
  }, [lastMessage]);

  // Auto-scroll vers le bas
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (autoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, autoScroll]);

  const clearMessages = () => {
    setMessages([]);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('fr-FR');
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'initial_data': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'payment_update': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'ping': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400';
    }
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case 'initial_data': return '📊';
      case 'payment_update': return '💳';
      case 'ping': return '🏓';
      case 'error': return '❌';
      default: return '📨';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                🔗 Test Server-Sent Events
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Test de la connexion SSE en temps réel
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={connect}
                disabled={isConnecting || isConnected}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {isConnecting ? 'Connexion...' : 'Connecter'}
              </button>
              
              <button
                onClick={disconnect}
                disabled={!isConnected}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                Déconnecter
              </button>
              
              <button
                onClick={reconnect}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Reconnecter
              </button>
            </div>
          </div>

          {/* Statut de connexion */}
          <div className="flex items-center gap-4">
            <div className={`px-3 py-2 rounded-lg ${
              isConnected ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
              isConnecting ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
              'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {isConnected ? '🟢 Connecté' : 
               isConnecting ? '🟡 Connexion...' : 
               '🔴 Déconnecté'}
            </div>
            
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Messages reçus: {messageCount}
            </div>
            
            {error && (
              <div className="text-sm text-red-600 dark:text-red-400">
                Erreur: {error}
              </div>
            )}
          </div>
        </div>

        {/* Contrôles */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Contrôles
            </h2>
            
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  Auto-scroll
                </span>
              </label>
              
              <button
                onClick={clearMessages}
                className="px-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
              >
                Vider les messages
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Messages SSE ({messages.length})
          </h2>
          
          <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-4 h-96 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-center text-slate-500 dark:text-slate-400 py-8">
                Aucun message reçu
              </div>
            ) : (
              <div className="space-y-2">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600"
                  >
                    <div className="flex-shrink-0">
                      <span className="text-lg">
                        {getMessageTypeIcon(message.type || 'message')}
                      </span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          getMessageTypeColor(message.type || 'message')
                        }`}>
                          {message.type || 'message'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {formatTimestamp(message.timestamp)}
                        </span>
                      </div>
                      
                      <div className="text-sm text-slate-700 dark:text-slate-300">
                        <pre className="whitespace-pre-wrap font-mono text-xs">
                          {JSON.stringify(message.data || message, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Dernier message */}
        {lastMessage && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Dernier Message
            </h2>
            
            <div className="bg-slate-100 dark:bg-slate-700 rounded-lg p-4">
              <pre className="whitespace-pre-wrap font-mono text-sm text-slate-800 dark:text-slate-200">
                {JSON.stringify(lastMessage, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
