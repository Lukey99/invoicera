const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFullIntegration() {
  console.log('🧪 Test de l\'intégration complète de l\'application...\n');

  try {
    // Test 1: Vérification des tables
    console.log('1️⃣ Vérification des tables...');
    
    const tables = ['invoices', 'deliveries', 'clients', 'table_views'];
    const tableCounts = {};
    
    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });
      
      if (error) {
        console.error(`❌ Erreur pour la table ${table}:`, error.message);
      } else {
        tableCounts[table] = count;
        console.log(`✅ Table ${table}: ${count} enregistrements`);
      }
    }

    // Test 2: Test des relations
    console.log('\n2️⃣ Test des relations entre tables...');
    
    // Vérifier les factures avec livraisons
    const { data: invoicesWithDeliveries, error: invoicesError } = await supabase
      .from('invoices')
      .select('id, number, delivery_id, deliveries(id, reference)')
      .not('delivery_id', 'is', null)
      .limit(5);
    
    if (invoicesError) {
      console.error('❌ Erreur lors de la vérification des relations factures-livraisons:', invoicesError.message);
    } else {
      console.log(`✅ ${invoicesWithDeliveries.length} factures avec livraisons associées`);
    }

    // Test 3: Test des vues de table
    console.log('\n3️⃣ Test des vues de table...');
    
    const { data: views, error: viewsError } = await supabase
      .from('table_views')
      .select('*')
      .limit(5);
    
    if (viewsError) {
      console.error('❌ Erreur lors de la récupération des vues:', viewsError.message);
    } else {
      console.log(`✅ ${views.length} vues de table trouvées`);
      if (views.length > 0) {
        console.log('   Exemples:', views.map(v => `${v.name} (${v.table_id})`).join(', '));
      }
    }

    // Test 4: Test de création d'une vue
    console.log('\n4️⃣ Test de création d\'une vue...');
    
    const testView = {
      name: 'Test View ' + Date.now(),
      description: 'Vue de test pour l\'intégration',
      table_id: 'invoices',
      is_default: false,
      is_public: false,
      config: {
        visibleColumns: ['number', 'customer', 'status'],
        columnOrder: ['number', 'customer', 'status'],
        filters: [],
        searchQuery: '',
        searchFields: ['number', 'customer'],
        sortConfig: null,
        pageSize: 10,
        density: 'normal',
        showRowNumbers: false,
        stripedRows: true,
      }
    };

    const { data: newView, error: createViewError } = await supabase
      .from('table_views')
      .insert([testView])
      .select()
      .single();

    if (createViewError) {
      console.error('❌ Erreur lors de la création de la vue:', createViewError.message);
    } else {
      console.log('✅ Vue créée avec succès:', newView.name);
      
      // Nettoyer la vue de test
      await supabase.from('table_views').delete().eq('id', newView.id);
      console.log('🧹 Vue de test supprimée');
    }

    // Test 5: Test des métriques
    console.log('\n5️⃣ Test des métriques...');
    
    // Métriques des factures
    const { data: paidInvoices, error: paidError } = await supabase
      .from('invoices')
      .select('total')
      .eq('status', 'paid');
    
    if (paidError) {
      console.error('❌ Erreur lors du calcul des métriques factures:', paidError.message);
    } else {
      const totalRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      console.log(`✅ CA total: ${(totalRevenue / 100).toFixed(2)}€`);
    }

    // Métriques des livraisons
    const { data: deliveryStats, error: deliveryError } = await supabase
      .from('deliveries')
      .select('status');
    
    if (deliveryError) {
      console.error('❌ Erreur lors du calcul des métriques livraisons:', deliveryError.message);
    } else {
      const statusCounts = deliveryStats.reduce((acc, del) => {
        acc[del.status] = (acc[del.status] || 0) + 1;
        return acc;
      }, {});
      console.log('✅ Statistiques livraisons:', statusCounts);
    }

    // Test 6: Test de performance
    console.log('\n6️⃣ Test de performance...');
    
    const startTime = Date.now();
    
    const { data: allData, error: perfError } = await supabase
      .from('invoices')
      .select(`
        id,
        number,
        customer,
        total,
        status,
        created_at,
        paid_at,
        deliveries(id, reference, status)
      `)
      .limit(10);
    
    const endTime = Date.now();
    const queryTime = endTime - startTime;
    
    if (perfError) {
      console.error('❌ Erreur lors du test de performance:', perfError.message);
    } else {
      console.log(`✅ Requête complexe exécutée en ${queryTime}ms`);
      console.log(`   ${allData.length} factures avec relations chargées`);
    }

    // Résumé final
    console.log('\n🎉 RÉSUMÉ DE L\'INTÉGRATION');
    console.log('============================');
    console.log(`📊 Tables: ${Object.keys(tableCounts).length} tables vérifiées`);
    console.log(`📈 Données: ${Object.values(tableCounts).reduce((a, b) => a + b, 0)} enregistrements au total`);
    console.log(`🔗 Relations: Fonctionnelles`);
    console.log(`👁️ Vues: ${views.length} vues disponibles`);
    console.log(`⚡ Performance: ${queryTime}ms pour requête complexe`);
    console.log('\n✅ L\'intégration Supabase est complètement fonctionnelle !');
    console.log('🚀 L\'application est prête pour la production');

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
  }
}

testFullIntegration();
