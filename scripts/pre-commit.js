#!/usr/bin/env node

/**
 * Script de pré-commit Git
 * Exécute les vérifications essentielles avant chaque commit
 */

const { execSync } = require('child_process');

console.log('🔒 PRÉ-COMMIT - Vérifications en cours...');

try {
  // 1. Formatage
  console.log('📝 Vérification du formatage...');
  execSync('npm run format:check', { stdio: 'pipe' });
  console.log('✅ Formatage OK');

  // 2. TypeScript
  console.log('🔍 Vérification TypeScript...');
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
  console.log('✅ TypeScript OK');

  // 3. Tests rapides (seulement les tests unitaires)
  console.log('🧪 Tests unitaires...');
  execSync('npm run test -- --passWithNoTests --watchAll=false', { stdio: 'pipe' });
  console.log('✅ Tests OK');

  console.log('\n🎉 PRÉ-COMMIT RÉUSSI ! Le commit peut être effectué.');
  process.exit(0);
} catch (error) {
  console.error('\n❌ PRÉ-COMMIT ÉCHOUÉ !');
  console.error('Le commit a été annulé. Corrigez les erreurs et réessayez.');
  console.error('Erreur:', error.message);
  process.exit(1);
}
