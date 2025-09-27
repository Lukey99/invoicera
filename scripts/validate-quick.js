#!/usr/bin/env node

/**
 * Script de validation rapide
 * Vérifie uniquement l'essentiel : format, build, tests
 */

const { execSync } = require('child_process');

console.log('⚡ VALIDATION RAPIDE');
console.log('='.repeat(40));

try {
  // 1. Vérification du formatage
  console.log('\n🔍 Vérification du formatage...');
  execSync('npm run format:check', { stdio: 'inherit' });
  console.log('✅ Formatage OK');

  // 2. Build
  console.log("\n🔨 Build de l'application...");
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build OK');

  // 3. Tests
  console.log('\n🧪 Exécution des tests...');
  execSync('npm run test', { stdio: 'inherit' });
  console.log('✅ Tests OK');

  console.log('\n🎉 VALIDATION RAPIDE RÉUSSIE !');
  process.exit(0);
} catch (error) {
  console.error('\n❌ VALIDATION RAPIDE ÉCHOUÉE !');
  console.error('Erreur:', error.message);
  process.exit(1);
}
