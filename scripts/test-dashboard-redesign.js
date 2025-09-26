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

async function testDashboardRedesign() {
  console.log('🎨 Test du nouveau design du dashboard...\n');
  
  const baseUrl = 'http://localhost:3000';
  
  const dashboardTests = [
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
      name: 'Effets visuels',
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
  let totalTests = dashboardTests.length;
  let totalScore = 0;
  
  console.log('📊 RÉSULTATS DU REDESIGN');
  console.log('========================\n');
  
  for (const test of dashboardTests) {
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
  
  console.log('🎯 RÉSUMÉ DU REDESIGN');
  console.log('=====================');
  console.log(`📊 Tests réussis: ${successCount}/${totalTests}`);
  console.log(`📈 Score moyen: ${averageScore}%`);
  
  if (successCount === totalTests && averageScore >= 80) {
    console.log('\n🎉 PARFAIT ! Le nouveau dashboard est opérationnel');
    console.log('✅ Graphique de revenus avec courbe smooth');
    console.log('✅ Actions rapides pertinentes');
    console.log('✅ Métriques clés utiles');
    console.log('✅ Effets visuels modernes');
    console.log('🚀 Design challengeant réussi !');
  } else if (successCount >= totalTests * 0.75 && averageScore >= 60) {
    console.log('\n✅ BON ! Le dashboard fonctionne bien');
    console.log('⚠️  Quelques améliorations mineures possibles');
    console.log('🔧 Design globalement réussi');
  } else if (successCount >= totalTests * 0.5) {
    console.log('\n⚠️  MOYEN ! Le dashboard a des problèmes');
    console.log('🔧 Des corrections sont nécessaires');
    console.log('💡 Fonctionnalités de base disponibles');
  } else {
    console.log('\n❌ PROBLÈME ! Le dashboard nécessite des corrections');
    console.log('🚨 Intervention requise');
  }
  
  console.log('\n🌐 URL du dashboard: http://localhost:3000/dashboard');
  console.log('📱 Testez manuellement pour voir le nouveau design');
}

testDashboardRedesign().catch(error => {
  console.error('❌ Erreur lors du test:', error.message);
  console.log('\n💡 Assurez-vous que le serveur de développement est démarré:');
  console.log('   npm run dev');
});
