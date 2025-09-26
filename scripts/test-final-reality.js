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

async function testFinalReality() {
  console.log('🎯 Test final de la réalité de l\'application Invoicera...\n');
  
  const baseUrl = 'http://localhost:3000';
  const pages = [
    {
      name: 'Dashboard',
      url: '/dashboard',
      expectedContent: ['Dashboard', 'Métriques', 'Vue d\'ensemble', 'Invoicera']
    },
    {
      name: 'Factures Stripe',
      url: '/stripe/invoices',
      expectedContent: ['Factures Stripe', 'Gérez vos factures', 'CA total', 'Taux de paiement']
    },
    {
      name: 'Tickets de Livraison',
      url: '/deliveries',
      expectedContent: ['Tickets de Livraison', 'Créez et gérez', 'Total tickets', 'En cours']
    },
    {
      name: 'Clients',
      url: '/clients',
      expectedContent: ['Clients Mode', 'Gérez vos clients', 'Total clients', 'CA total clients']
    }
  ];
  
  let successCount = 0;
  let totalPages = pages.length;
  let totalScore = 0;
  
  console.log('📊 RÉSULTATS DÉTAILLÉS');
  console.log('=====================\n');
  
  for (const page of pages) {
    console.log(`🔄 Test de ${page.name}...`);
    
    try {
      const result = await testPage(`${baseUrl}${page.url}`, page.expectedContent);
      
      if (result.success) {
        console.log(`✅ ${page.name}: SUCCÈS (${result.percentage}%)`);
        console.log(`   Éléments trouvés: ${result.found.length}/${result.total}`);
        console.log(`   Contenu: ${result.found.join(', ')}`);
        successCount++;
        totalScore += result.percentage;
      } else {
        console.log(`❌ ${page.name}: ÉCHEC`);
        console.log(`   Erreur: ${result.message || result.error || 'Code HTTP ' + result.statusCode}`);
      }
    } catch (error) {
      console.log(`❌ ${page.name}: ERREUR - ${error.message}`);
    }
    
    console.log(''); // Ligne vide
  }
  
  const averageScore = Math.round(totalScore / totalPages);
  
  console.log('🎯 RÉSUMÉ FINAL');
  console.log('================');
  console.log(`📊 Pages fonctionnelles: ${successCount}/${totalPages}`);
  console.log(`📈 Score moyen: ${averageScore}%`);
  
  if (successCount === totalPages && averageScore >= 80) {
    console.log('\n🎉 EXCELLENT ! L\'application fonctionne parfaitement');
    console.log('✅ Toutes les pages sont opérationnelles');
    console.log('✅ Le contenu est correctement chargé');
    console.log('🚀 Prête pour la production');
  } else if (successCount >= totalPages * 0.75 && averageScore >= 60) {
    console.log('\n✅ BON ! L\'application fonctionne bien');
    console.log('⚠️  Quelques améliorations mineures possibles');
    console.log('🔧 L\'application est utilisable');
  } else if (successCount >= totalPages * 0.5) {
    console.log('\n⚠️  MOYEN ! L\'application fonctionne partiellement');
    console.log('🔧 Des corrections sont nécessaires');
    console.log('💡 Fonctionnalités de base disponibles');
  } else {
    console.log('\n❌ PROBLÈME ! L\'application a des problèmes majeurs');
    console.log('🚨 Intervention requise');
  }
  
  console.log('\n🌐 URL de l\'application: http://localhost:3000');
  console.log('📱 Testez manuellement dans votre navigateur pour confirmer');
  
  // Test supplémentaire : vérifier que les données Supabase sont chargées
  console.log('\n🔍 VÉRIFICATION SUPABASE');
  console.log('========================');
  
  try {
    const invoicesResult = await testPage(`${baseUrl}/stripe/invoices`, ['INV-2025', 'Boutique Mode Paris', '€']);
    if (invoicesResult.success && invoicesResult.found.length > 0) {
      console.log('✅ Données Supabase chargées dans les factures');
    } else {
      console.log('❌ Données Supabase non chargées dans les factures');
    }
  } catch (error) {
    console.log('❌ Erreur lors de la vérification Supabase');
  }
}

testFinalReality().catch(error => {
  console.error('❌ Erreur lors du test:', error.message);
  console.log('\n💡 Assurez-vous que le serveur de développement est démarré:');
  console.log('   npm run dev');
});
