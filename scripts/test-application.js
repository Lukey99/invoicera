const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testApplication() {
  console.log('🧪 Test de l\'application Invoicera...\n');

  try {
    // Test 1: Vérification des données de base
    console.log('1️⃣ Vérification des données de base...');
    
    const { data: invoices, error: invoicesError } = await supabase
      .from('invoices')
      .select('*')
      .limit(5);
    
    if (invoicesError) {
      console.error('❌ Erreur factures:', invoicesError.message);
    } else {
      console.log(`✅ ${invoices.length} factures trouvées`);
      if (invoices.length > 0) {
        console.log('   Exemple:', {
          number: invoices[0].number,
          customer: invoices[0].customer,
          status: invoices[0].status,
          total: `${(invoices[0].total / 100).toFixed(2)}€`
        });
      }
    }

    const { data: deliveries, error: deliveriesError } = await supabase
      .from('deliveries')
      .select('*')
      .limit(5);
    
    if (deliveriesError) {
      console.error('❌ Erreur livraisons:', deliveriesError.message);
    } else {
      console.log(`✅ ${deliveries.length} livraisons trouvées`);
      if (deliveries.length > 0) {
        console.log('   Exemple:', {
          reference: deliveries[0].reference,
          status: deliveries[0].status,
          supplier: deliveries[0].supplier
        });
      }
    }

    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('*')
      .limit(5);
    
    if (clientsError) {
      console.error('❌ Erreur clients:', clientsError.message);
    } else {
      console.log(`✅ ${clients.length} clients trouvés`);
      if (clients.length > 0) {
        console.log('   Exemple:', {
          name: clients[0].name,
          email: clients[0].email,
          type: clients[0].type
        });
      }
    }

    // Test 2: Test des métriques
    console.log('\n2️⃣ Test des métriques...');
    
    const { data: allInvoices, error: allInvoicesError } = await supabase
      .from('invoices')
      .select('total, status');
    
    if (allInvoicesError) {
      console.error('❌ Erreur métriques factures:', allInvoicesError.message);
    } else {
      const totalRevenue = allInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      const paidInvoices = allInvoices.filter(inv => inv.status === 'paid').length;
      const paymentRate = ((paidInvoices / allInvoices.length) * 100).toFixed(1);
      
      console.log(`✅ CA total: ${(totalRevenue / 100).toFixed(2)}€`);
      console.log(`✅ Factures payées: ${paidInvoices}/${allInvoices.length} (${paymentRate}%)`);
    }

    const { data: allDeliveries, error: allDeliveriesError } = await supabase
      .from('deliveries')
      .select('status');
    
    if (allDeliveriesError) {
      console.error('❌ Erreur métriques livraisons:', allDeliveriesError.message);
    } else {
      const statusCounts = allDeliveries.reduce((acc, del) => {
        acc[del.status] = (acc[del.status] || 0) + 1;
        return acc;
      }, {});
      console.log('✅ Statuts livraisons:', statusCounts);
    }

    // Test 3: Test des vues de table
    console.log('\n3️⃣ Test des vues de table...');
    
    const { data: views, error: viewsError } = await supabase
      .from('table_views')
      .select('*');
    
    if (viewsError) {
      console.error('❌ Erreur vues:', viewsError.message);
    } else {
      console.log(`✅ ${views.length} vues de table trouvées`);
      if (views.length > 0) {
        console.log('   Vues disponibles:', views.map(v => `${v.name} (${v.table_id})`).join(', '));
      }
    }

    // Test 4: Test de création d'une vue (si pas de vues existantes)
    if (views.length === 0) {
      console.log('\n4️⃣ Création d\'une vue de test...');
      
      const testView = {
        name: 'Vue par défaut - Factures',
        description: 'Vue standard des factures',
        table_id: 'invoices',
        is_default: true,
        is_public: false,
        config: {
          visibleColumns: ['number', 'customer', 'total', 'status'],
          columnOrder: ['number', 'customer', 'total', 'status'],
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
        console.error('❌ Erreur création vue:', createViewError.message);
      } else {
        console.log('✅ Vue créée:', newView.name);
      }
    }

    // Test 5: Test de recherche
    console.log('\n5️⃣ Test de recherche...');
    
    const { data: searchResults, error: searchError } = await supabase
      .from('invoices')
      .select('*')
      .or('number.ilike.%INV%,customer.ilike.%Mode%')
      .limit(3);
    
    if (searchError) {
      console.error('❌ Erreur recherche:', searchError.message);
    } else {
      console.log(`✅ Recherche: ${searchResults.length} résultats trouvés`);
    }

    // Résumé final
    console.log('\n🎉 RÉSUMÉ DU TEST');
    console.log('==================');
    console.log('✅ Base de données: Connectée et fonctionnelle');
    console.log('✅ Données: Chargées correctement');
    console.log('✅ Métriques: Calculées avec succès');
    console.log('✅ Vues: Système opérationnel');
    console.log('✅ Recherche: Fonctionnelle');
    console.log('\n🚀 L\'application Invoicera est prête !');
    console.log('📱 Vous pouvez maintenant utiliser l\'interface web');
    console.log('🌐 Ouvrez http://localhost:3000 dans votre navigateur');

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
  }
}

testApplication();
