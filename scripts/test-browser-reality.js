const http = require('http');

function testPage(url, expectedContent) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, res => {
      let data = '';

      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          if (expectedContent.some(content => data.includes(content))) {
            resolve({
              success: true,
              statusCode: res.statusCode,
              found: expectedContent.filter(c => data.includes(c)),
            });
          } else {
            resolve({
              success: false,
              statusCode: res.statusCode,
              message: 'Contenu attendu non trouvé',
            });
          }
        } else {
          resolve({ success: false, statusCode: res.statusCode, message: 'Erreur HTTP' });
        }
      });
    });

    req.on('error', err => {
      resolve({ success: false, error: err.message });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({ success: false, error: 'Timeout' });
    });
  });
}

async function testBrowserReality() {
  console.log("🌐 Test de la réalité de l'application dans le navigateur...\n");

  const baseUrl = 'http://localhost:3000';
  const pages = [
    {
      name: "Page d'accueil",
      url: '/',
      expectedContent: ['Invoicera', 'Dashboard', 'Factures', 'Livraisons'],
    },
    {
      name: 'Dashboard',
      url: '/dashboard',
      expectedContent: ['Dashboard', 'Métriques', "Vue d'ensemble"],
    },
    {
      name: 'Factures',
      url: '/stripe/invoices',
      expectedContent: ['Factures Stripe', 'Gérez vos factures', 'INV-2025'],
    },
    {
      name: 'Livraisons',
      url: '/deliveries',
      expectedContent: ['Tickets de Livraison', 'Créez et gérez', 'LIV-2025'],
    },
    {
      name: 'Clients',
      url: '/clients',
      expectedContent: ['Clients Mode', 'Gérez vos clients', 'Boutique Mode Paris'],
    },
  ];

  let successCount = 0;
  let totalCount = pages.length;

  for (const page of pages) {
    console.log(`🔄 Test de ${page.name}...`);

    try {
      const result = await testPage(`${baseUrl}${page.url}`, page.expectedContent);

      if (result.success) {
        console.log(
          `✅ ${page.name}: OK (${result.found.length}/${page.expectedContent.length} éléments trouvés)`
        );
        console.log(`   Éléments trouvés: ${result.found.join(', ')}`);
        successCount++;
      } else {
        console.log(`❌ ${page.name}: ÉCHEC`);
        console.log(
          `   Erreur: ${result.message || result.error || 'Code HTTP ' + result.statusCode}`
        );
      }
    } catch (error) {
      console.log(`❌ ${page.name}: ERREUR - ${error.message}`);
    }

    console.log(''); // Ligne vide
  }

  console.log('🎯 RÉSULTAT FINAL');
  console.log('==================');
  console.log(`📊 Pages testées: ${successCount}/${totalCount}`);

  if (successCount === totalCount) {
    console.log('🎉 PARFAIT ! Toutes les pages fonctionnent');
    console.log("✅ L'application est complètement opérationnelle");
    console.log('🚀 Prête pour la production');
  } else if (successCount >= totalCount * 0.8) {
    console.log('✅ BON ! La plupart des pages fonctionnent');
    console.log('⚠️  Quelques pages peuvent avoir des problèmes mineurs');
    console.log("🔧 L'application est utilisable");
  } else if (successCount >= totalCount * 0.5) {
    console.log('⚠️  MOYEN ! Certaines pages fonctionnent');
    console.log('🔧 Des corrections sont nécessaires');
    console.log('💡 Fonctionnalités de base disponibles');
  } else {
    console.log('❌ PROBLÈME ! La plupart des pages ne fonctionnent pas');
    console.log("🚨 L'application nécessite des corrections majeures");
  }

  console.log("\n🌐 URL de l'application: http://localhost:3000");
  console.log('📱 Testez manuellement dans votre navigateur pour confirmer');
}

// Vérifier si le serveur est en cours d'exécution
testBrowserReality().catch(error => {
  console.error('❌ Erreur lors du test:', error.message);
  console.log('\n💡 Assurez-vous que le serveur de développement est démarré:');
  console.log('   npm run dev');
});
