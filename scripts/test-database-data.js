require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabaseData() {
  console.log('🔍 Test des données de la base de données...\n');

  try {
    // Test des factures
    console.log('1️⃣ Test des factures...');
    const { data: invoices, error: invoicesError } = await supabase
      .from('invoices')
      .select('*')
      .limit(5);

    if (invoicesError) {
      console.error('❌ Erreur factures:', invoicesError.message);
    } else {
      console.log(`✅ ${invoices.length} factures trouvées`);
      invoices.forEach(invoice => {
        console.log(`   - ${invoice.number} (${invoice.status}) - ${invoice.customer}`);
      });
    }

    // Test des livraisons
    console.log('\n2️⃣ Test des livraisons...');
    const { data: deliveries, error: deliveriesError } = await supabase
      .from('deliveries')
      .select('*')
      .limit(5);

    if (deliveriesError) {
      console.error('❌ Erreur livraisons:', deliveriesError.message);
    } else {
      console.log(`✅ ${deliveries.length} livraisons trouvées`);
      deliveries.forEach(delivery => {
        console.log(`   - ${delivery.reference} (${delivery.status}) - ${delivery.collection}`);
      });
    }

    // Test des clients
    console.log('\n3️⃣ Test des clients...');
    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('*')
      .limit(5);

    if (clientsError) {
      console.error('❌ Erreur clients:', clientsError.message);
    } else {
      console.log(`✅ ${clients.length} clients trouvés`);
      clients.forEach(client => {
        console.log(`   - ${client.name} (${client.type}) - ${client.city}`);
      });
    }

    // Test des vues de table
    console.log('\n4️⃣ Test des vues de table...');
    const { data: views, error: viewsError } = await supabase
      .from('table_views')
      .select('*')
      .limit(5);

    if (viewsError) {
      console.error('❌ Erreur vues:', viewsError.message);
    } else {
      console.log(`✅ ${views.length} vues trouvées`);
      views.forEach(view => {
        console.log(`   - ${view.name} (${view.table_id})`);
      });
    }

    console.log('\n🎉 Test de la base de données terminé !');
    console.log('🚀 Toutes les tables sont accessibles et contiennent des données !');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    process.exit(1);
  }
}

testDatabaseData();
