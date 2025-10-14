#!/usr/bin/env node

/**
 * Script de test pour vérifier la connexion WebSocket
 */

const WebSocket = require('ws');

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3002';

console.log('🔍 Test de connexion WebSocket...');
console.log(`   URL: ${WS_URL}`);

const ws = new WebSocket(WS_URL);

ws.on('open', () => {
  console.log('✅ Connexion WebSocket établie');
  
  // Envoyer un message de test
  const testMessage = {
    type: 'test',
    data: { message: 'Test de connexion' },
    timestamp: new Date().toISOString()
  };
  
  ws.send(JSON.stringify(testMessage));
  console.log('📤 Message de test envoyé');
});

ws.on('message', (data) => {
  try {
    const message = JSON.parse(data);
    console.log('📨 Message reçu:', message);
  } catch (error) {
    console.log('📨 Message brut reçu:', data.toString());
  }
});

ws.on('error', (error) => {
  console.error('❌ Erreur WebSocket:', error.message);
  console.log('\n💡 Solutions possibles:');
  console.log('   1. Vérifiez que le serveur WebSocket est démarré: npm run websocket');
  console.log('   2. Vérifiez l\'URL WebSocket dans .env.local');
  console.log('   3. Vérifiez que le port 3001 n\'est pas utilisé par une autre application');
  process.exit(1);
});

ws.on('close', (code, reason) => {
  console.log(`🔌 Connexion WebSocket fermée: ${code} - ${reason}`);
  process.exit(0);
});

// Timeout après 5 secondes
setTimeout(() => {
  console.log('⏰ Timeout atteint');
  ws.close();
  process.exit(0);
}, 5000);
