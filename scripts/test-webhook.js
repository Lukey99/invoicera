#!/usr/bin/env node

/**
 * Script de test pour le webhook Stripe
 */

const http = require('http');

const testWebhook = () => {
  const postData = JSON.stringify({ test: true });
  
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/webhooks/stripe',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  console.log('🔍 Test du webhook Stripe...');
  console.log('   URL: http://localhost:3000/api/webhooks/stripe');

  const req = http.request(options, (res) => {
    console.log(`📡 Statut de réponse: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('📨 Réponse du webhook:', data);
      
      if (res.statusCode === 400) {
        console.log('✅ Webhook accessible (erreur de signature attendue)');
      } else if (res.statusCode === 200) {
        console.log('✅ Webhook fonctionne parfaitement !');
      } else {
        console.log(`⚠️ Webhook répond avec le statut: ${res.statusCode}`);
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ Erreur de connexion:', err.message);
    console.log('💡 Assurez-vous que l\'application Next.js est démarrée (npm run dev)');
  });

  req.write(postData);
  req.end();
};

// Attendre un peu que l'application démarre
setTimeout(testWebhook, 3000);
