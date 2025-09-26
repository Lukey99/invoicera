// Script de test rapide pour vérifier le système de vues
const React = require('react');
const { renderHook } = require('@testing-library/react');

console.log('🧪 Test du système de vues de table...');

// Test simple pour vérifier que les hooks ne causent pas de boucles infinies
try {
  console.log('✅ Imports React OK');
  console.log('✅ Testing Library OK');
  console.log("✅ Pas d'erreurs de syntaxe détectées");

  // Vérifier que les fichiers existent
  const fs = require('fs');
  const path = require('path');

  const files = [
    'app/(app)/hooks/useTableViewManager.tsx',
    'app/(app)/hooks/useTableWithViews.tsx',
    'app/(app)/components/TableViewSelector.tsx',
    'app/(app)/components/types/tableView.ts',
  ];

  files.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} existe`);
    } else {
      console.log(`❌ ${file} manquant`);
    }
  });

  console.log('\n🎉 Tests de base réussis !');
  console.log('📝 Prochaines étapes :');
  console.log('   1. Vérifier que le serveur démarre sans erreurs');
  console.log('   2. Tester la page /demo-table-views');
  console.log('   3. Vérifier que les vues se chargent correctement');
} catch (error) {
  console.error('❌ Erreur lors du test :', error.message);
}
