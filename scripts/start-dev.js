#!/usr/bin/env node

/**
 * Script de démarrage pour l'environnement de développement
 * Lance le serveur WebSocket et l'application Next.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Démarrage de l\'environnement de développement Invoicera...\n');

// Démarrer le serveur WebSocket
console.log('🔌 Démarrage du serveur WebSocket...');
const websocketProcess = spawn('node', [path.join(__dirname, 'websocket-server.js')], {
  stdio: 'pipe',
  shell: true
});

websocketProcess.stdout.on('data', (data) => {
  console.log(`[WebSocket] ${data.toString().trim()}`);
});

websocketProcess.stderr.on('data', (data) => {
  console.error(`[WebSocket Error] ${data.toString().trim()}`);
});

// Attendre un peu que le WebSocket démarre
setTimeout(() => {
  console.log('\n🌐 Démarrage de l\'application Next.js...');
  
  // Démarrer Next.js
  const nextProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true
  });

  nextProcess.on('close', (code) => {
    console.log(`\n📱 Application Next.js fermée avec le code ${code}`);
    websocketProcess.kill();
    process.exit(code);
  });

  nextProcess.on('error', (error) => {
    console.error(`❌ Erreur Next.js: ${error.message}`);
    websocketProcess.kill();
    process.exit(1);
  });

}, 2000);

// Gérer l'arrêt propre
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt de l\'environnement de développement...');
  websocketProcess.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Arrêt de l\'environnement de développement...');
  websocketProcess.kill();
  process.exit(0);
});

// Gérer les erreurs du WebSocket
websocketProcess.on('error', (error) => {
  console.error(`❌ Erreur WebSocket: ${error.message}`);
  process.exit(1);
});

websocketProcess.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Serveur WebSocket fermé avec le code ${code}`);
    process.exit(1);
  }
});
