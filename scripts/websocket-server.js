#!/usr/bin/env node

/**
 * Serveur WebSocket simple pour les notifications de paiement
 * En production, utilisez un service comme Pusher, Socket.io, ou Redis
 */

const WebSocket = require('ws');
const http = require('http');

const PORT = process.env.WS_PORT || 3002;
const HOST = process.env.WS_HOST || 'localhost';

// Créer le serveur HTTP
const server = http.createServer();

// Créer le serveur WebSocket
const wss = new WebSocket.Server({ server });

// Stocker les connexions actives
const clients = new Set();

console.log(`🚀 Démarrage du serveur WebSocket sur ws://${HOST}:${PORT}`);

wss.on('connection', (ws, req) => {
  console.log('🔌 Nouvelle connexion WebSocket');
  clients.add(ws);
  
  // Envoyer un message de bienvenue
  ws.send(JSON.stringify({
    type: 'connection',
    data: { message: 'Connexion WebSocket établie' },
    timestamp: new Date().toISOString()
  }));
  
  // Gérer les messages entrants
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('📨 Message reçu:', data);
      
      // Diffuser le message à tous les clients connectés
      broadcast({
        type: 'message',
        data: data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ Erreur de parsing du message:', error);
    }
  });
  
  // Gérer la fermeture de connexion
  ws.on('close', () => {
    console.log('🔌 Connexion WebSocket fermée');
    clients.delete(ws);
  });
  
  // Gérer les erreurs
  ws.on('error', (error) => {
    console.error('❌ Erreur WebSocket:', error);
    clients.delete(ws);
  });
});

// Fonction pour diffuser un message à tous les clients
function broadcast(message) {
  const messageStr = JSON.stringify(message);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}

// Fonction pour envoyer une notification de paiement
function sendPaymentNotification(type, data) {
  const notification = {
    type: type,
    data: data,
    timestamp: new Date().toISOString()
  };
  
  console.log('🔔 Envoi de notification de paiement:', notification);
  broadcast(notification);
}

// Démarrer le serveur
server.listen(PORT, HOST, () => {
  console.log(`✅ Serveur WebSocket démarré sur ws://${HOST}:${PORT}`);
  console.log(`📊 ${clients.size} client(s) connecté(s)`);
});

// Gérer l'arrêt propre du serveur
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt du serveur WebSocket...');
  
  // Fermer toutes les connexions
  clients.forEach(client => {
    client.close();
  });
  
  // Fermer le serveur
  server.close(() => {
    console.log('✅ Serveur WebSocket arrêté');
    process.exit(0);
  });
});

// Exporter les fonctions pour les tests
module.exports = {
  broadcast,
  sendPaymentNotification,
  getClientCount: () => clients.size
};
