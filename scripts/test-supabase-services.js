require('dotenv').config({ path: '.env.local' });
const { InvoiceService, DeliveryService, ClientService, TableViewService, testConnection } = require('../app/(app)/lib/supabase');

async function testServices() {
  console.log('🔍 Test des services Supabase...\n');

  try {
    // Test de connexion
    console.log('1️⃣ Test de connexion...');
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error('Connexion échouée');
    }
    console.log('✅ Connexion réussie\n');

    // Test des factures
    console.log('2️⃣ Test des factures...');
    const invoices = await InvoiceService.getAll();
    console.log(`✅ ${invoices.length} factures récupérées`);
    
    const paidInvoices = await InvoiceService.getPaid();
    console.log(`✅ ${paidInvoices.length} factures payées`);
    
    const withoutDelivery = await InvoiceService.getWithoutDelivery();
    console.log(`✅ ${withoutDelivery.length} factures sans livraison\n`);

    // Test des livraisons
    console.log('3️⃣ Test des livraisons...');
    const deliveries = await DeliveryService.getAll();
    console.log(`✅ ${deliveries.length} livraisons récupérées`);
    
    const inTransitDeliveries = await DeliveryService.getByStatus('in_transit');
    console.log(`✅ ${inTransitDeliveries.length} livraisons en transit\n`);

    // Test des clients
    console.log('4️⃣ Test des clients...');
    const clients = await ClientService.getAll();
    console.log(`✅ ${clients.length} clients récupérés`);
    
    const activeClients = await ClientService.getByStatus('active');
    console.log(`✅ ${activeClients.length} clients actifs\n`);

    // Test des vues de table
    console.log('5️⃣ Test des vues de table...');
    const invoiceViews = await TableViewService.getByTableId('invoices');
    console.log(`✅ ${invoiceViews.length} vues pour les factures`);
    
    const deliveryViews = await TableViewService.getByTableId('deliveries');
    console.log(`✅ ${deliveryViews.length} vues pour les livraisons\n`);

    console.log('🎉 Tous les services fonctionnent correctement !');
    console.log('🚀 Votre application est prête à utiliser Supabase !');

  } catch (error) {
    console.error('❌ Erreur lors du test des services:', error.message);
    process.exit(1);
  }
}

testServices();
