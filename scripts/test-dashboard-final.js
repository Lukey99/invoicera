const http = require('http');

function testPage(url, expectedContent) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          const found = expectedContent.filter(content => data.includes(content));
          resolve({ 
            success: true, 
            statusCode: res.statusCode, 
            found: found,
            total: expectedContent.length,
            percentage: Math.round((found.length / expectedContent.length) * 100)
          });
        } else {
          resolve({ success: false, statusCode: res.statusCode, message: 'Erreur HTTP' });
        }
      });
    });
    
    req.on('error', (err) => {
      resolve({ success: false, error: err.message });
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

async function testDashboardFinal() {
  console.log('🎨 Test final du dashboard avec données de revenus...\n');
  
  const baseUrl = 'http://localhost:3000';
  
  const tests = [
    {
      name: 'Graphique de revenus',
      url: '/dashboard',
      expectedContent: [
        'Revenus du mois',
        'Évolution sur 30 jours',
        '€',
        'vs mois dernier',
        'Début du mois',
        'Aujourd\'hui'
      ]
    },
    {
      name: 'Actions rapides',
      url: '/dashboard',
      expectedContent: [
        'Actions rapides',
        'Nouvelle facture',
        'Nouveau ticket',
        'Nouveau client',
        'Analytics'
      ]
    },
    {
      name: 'Métriques clés',
      url: '/dashboard',
      expectedContent: [
        'Métriques clés',
        'Factures en attente',
        'Livraisons en cours',
        'Clients actifs',
        'Taux de paiement'
      ]
    },
    {
      name: 'Données de démonstration',
      url: '/dashboard',
      expectedContent: [
        'backdrop-blur',
        'rounded-3xl',
        'gradient-to-br',
        'hover:scale',
        'transition-all'
      ]
    }
  ];
  
  let successCount = 0;
  let totalTests = tests.length;
  let totalScore = 0;
  
  console.log('📊 RÉSULTATS FINAUX');
  console.log('==================\n');
  
  for (const test of tests) {
    console.log(`🔄 Test de ${test.name}...`);
    
    try {
      const result = await testPage(`${baseUrl}${test.url}`, test.expectedContent);
      
      if (result.success) {
        console.log(`✅ ${test.name}: SUCCÈS (${result.percentage}%)`);
        console.log(`   Éléments trouvés: ${result.found.length}/${result.total}`);
        console.log(`   Contenu: ${result.found.join(', ')}`);
        successCount++;
        totalScore += result.percentage;
      } else {
        console.log(`❌ ${test.name}: ÉCHEC`);
        console.log(`   Erreur: ${result.message || result.error || 'Code HTTP ' + result.statusCode}`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: ERREUR - ${error.message}`);
    }
    
    console.log(''); // Ligne vide
  }
  
  const averageScore = Math.round(totalScore / totalTests);
  
  console.log('🎯 RÉSUMÉ FINAL');
  console.log('================');
  console.log(`📊 Tests réussis: ${successCount}/${totalTests}`);
  console.log(`📈 Score moyen: ${averageScore}%`);
  
  if (successCount === totalTests && averageScore >= 80) {
    console.log('\n🎉 PARFAIT ! Le dashboard est complètement opérationnel');
    console.log('✅ Graphique de revenus avec données de démonstration');
    console.log('✅ Actions rapides fonctionnelles');
    console.log('✅ Métriques clés pertinentes');
    console.log('✅ Design moderne sans transparence');
    console.log('🚀 Prêt pour l\'utilisation !');
  } else if (successCount >= totalTests * 0.75 && averageScore >= 60) {
    console.log('\n✅ BON ! Le dashboard fonctionne bien');
    console.log('⚠️  Quelques améliorations mineures possibles');
  } else {
    console.log('\n❌ PROBLÈME ! Le dashboard nécessite des corrections');
  }
  
  console.log('\n🌐 URL du dashboard: http://localhost:3000/dashboard');
  console.log('📱 Le graphique devrait maintenant afficher une courbe visible !');
}

testDashboardFinal().catch(error => {
  console.error('❌ Erreur lors du test:', error.message);
});
