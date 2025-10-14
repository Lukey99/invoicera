#!/usr/bin/env node

/**
 * Script pour démarrer l'application avec les bonnes variables d'environnement
 */

const { spawn } = require('child_process');
const path = require('path');

// Variables d'environnement par défaut
const env = {
  ...process.env,
  NEXT_PUBLIC_WS_URL: 'ws://localhost:3002',
  NODE_ENV: 'development'
};

console.log('🚀 Démarrage de l\'application Invoicera...');
console.log('🔌 WebSocket URL:', env.NEXT_PUBLIC_WS_URL);

// Démarrer Next.js
const nextProcess = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: true,
  env: env
});

nextProcess.on('close', (code) => {
  console.log(`\n📱 Application fermée avec le code ${code}`);
  process.exit(code);
});

nextProcess.on('error', (error) => {
  console.error(`❌ Erreur Next.js: ${error.message}`);
  process.exit(1);
});

// Gérer l'arrêt propre
process.on('SIGINT', () => {
  console.log('\n🛑 Arrêt de l\'application...');
  nextProcess.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Arrêt de l\'application...');
  nextProcess.kill();
  process.exit(0);
});
