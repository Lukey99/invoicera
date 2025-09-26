const puppeteer = require('puppeteer');

async function testDashboard() {
  console.log('🧪 Test simple du dashboard...\n');
  
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.goto('http://localhost:3000/dashboard', { 
      waitUntil: 'networkidle0',
      timeout: 10000 
    });
    
    // Attendre que le contenu se charge
    await page.waitForTimeout(3000);
    
    // Vérifier les éléments de base
    const title = await page.$eval('h1', el => el.textContent).catch(() => 'Non trouvé');
    console.log('📋 Titre de la page:', title);
    
    // Vérifier les métriques
    const metrics = await page.$$eval('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4.gap-6 > div', 
      elements => elements.length
    ).catch(() => 0);
    console.log('📊 Nombre de métriques:', metrics);
    
    // Vérifier le graphique
    const chart = await page.$('[class*="RevenueChart"]').catch(() => null);
    console.log('📈 Graphique présent:', chart ? 'Oui' : 'Non');
    
    // Vérifier les actions rapides
    const actions = await page.$('[class*="QuickActions"]').catch(() => null);
    console.log('⚡ Actions rapides présentes:', actions ? 'Oui' : 'Non');
    
    // Vérifier les sections de livraisons
    const deliveries = await page.$eval('h3', el => el.textContent).catch(() => 'Non trouvé');
    console.log('🚚 Section livraisons:', deliveries);
    
    console.log('\n✅ Test terminé !');
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await browser.close();
  }
}

testDashboard();
