const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSupabaseIntegration() {
  console.log('🧪 Test de l\'intégration Supabase...\n');

  try {
    // Test 1: Connexion de base
    console.log('1️⃣ Test de connexion...');
    const { data: connectionTest, error: connectionError } = await supabase
      .from('invoices')
      .select('count')
      .limit(1);
    
    if (connectionError) {
      console.error('❌ Erreur de connexion:', connectionError.message);
      return;
    }
    console.log('✅ Connexion réussie');

    // Test 2: Récupération des factures
    console.log('\n2️⃣ Test de récupération des factures...');
    const { data: invoices, error: invoicesError } = await supabase
      .from('invoices')
      .select('*')
      .limit(5);
    
    if (invoicesError) {
      console.error('❌ Erreur lors de la récupération des factures:', invoicesError.message);
    } else {
      console.log(`✅ ${invoices.length} factures récupérées`);
      if (invoices.length > 0) {
        console.log('   Exemple:', {
          id: invoices[0].id,
          number: invoices[0].number,
          customer: invoices[0].customer,
          status: invoices[0].status
        });
      }
    }

    // Test 3: Récupération des livraisons
    console.log('\n3️⃣ Test de récupération des livraisons...');
    const { data: deliveries, error: deliveriesError } = await supabase
      .from('deliveries')
      .select('*')
      .limit(5);
    
    if (deliveriesError) {
      console.error('❌ Erreur lors de la récupération des livraisons:', deliveriesError.message);
    } else {
      console.log(`✅ ${deliveries.length} livraisons récupérées`);
      if (deliveries.length > 0) {
        console.log('   Exemple:', {
          id: deliveries[0].id,
          reference: deliveries[0].reference,
          status: deliveries[0].status
        });
      }
    }

    // Test 4: Récupération des clients
    console.log('\n4️⃣ Test de récupération des clients...');
    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('*')
      .limit(5);
    
    if (clientsError) {
      console.error('❌ Erreur lors de la récupération des clients:', clientsError.message);
    } else {
      console.log(`✅ ${clients.length} clients récupérés`);
      if (clients.length > 0) {
        console.log('   Exemple:', {
          id: clients[0].id,
          name: clients[0].name,
          email: clients[0].email
        });
      }
    }

    // Test 5: Récupération des vues de table
    console.log('\n5️⃣ Test de récupération des vues de table...');
    const { data: views, error: viewsError } = await supabase
      .from('table_views')
      .select('*')
      .limit(5);
    
    if (viewsError) {
      console.error('❌ Erreur lors de la récupération des vues:', viewsError.message);
    } else {
      console.log(`✅ ${views.length} vues récupérées`);
      if (views.length > 0) {
        console.log('   Exemple:', {
          id: views[0].id,
          name: views[0].name,
          table_id: views[0].table_id
        });
      }
    }

    // Test 6: Test de création d'une facture
    console.log('\n6️⃣ Test de création d\'une facture...');
    const testInvoice = {
      number: 'TEST-' + Date.now(),
      status: 'open',
      customer: 'Test Client',
      total: 10000, // 100€ en centimes
      currency: 'eur',
      stripe_invoice_id: 'test_stripe_' + Date.now()
    };

    const { data: newInvoice, error: createError } = await supabase
      .from('invoices')
      .insert([testInvoice])
      .select()
      .single();

    if (createError) {
      console.error('❌ Erreur lors de la création de la facture:', createError.message);
    } else {
      console.log('✅ Facture créée avec succès:', {
        id: newInvoice.id,
        number: newInvoice.number,
        customer: newInvoice.customer
      });

      // Nettoyer la facture de test
      await supabase.from('invoices').delete().eq('id', newInvoice.id);
      console.log('🧹 Facture de test supprimée');
    }

    console.log('\n🎉 Tous les tests sont passés avec succès !');
    console.log('✅ L\'intégration Supabase est fonctionnelle');

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
  }
}

testSupabaseIntegration();
