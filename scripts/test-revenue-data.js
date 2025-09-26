// Test des données de revenus générées
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRevenueData() {
  console.log('📊 Test des données de revenus...\n');

  try {
    // Récupérer les factures de Supabase
    const { data: invoices, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.log('❌ Erreur Supabase:', error.message);
      return;
    }

    console.log(`📈 Factures trouvées: ${invoices.length}`);
    
    if (invoices.length > 0) {
      console.log('\n💰 Détails des factures:');
      invoices.forEach((invoice, index) => {
        console.log(`  ${index + 1}. ${invoice.number || 'N/A'} - ${invoice.customer || 'N/A'} - ${(invoice.total / 100).toFixed(2)}€ - ${invoice.status}`);
      });
      
      // Calculer les revenus par jour des 30 derniers jours
      const today = new Date();
      const last30Days = [];
      
      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayInvoices = invoices.filter(invoice => 
          invoice.created_at && invoice.created_at.startsWith(dateStr)
        );
        
        const totalAmount = dayInvoices.reduce((sum, invoice) => sum + (invoice.total || 0), 0);
        
        last30Days.push({
          date: dateStr,
          amount: totalAmount / 100,
          count: dayInvoices.length
        });
      }
      
      console.log('\n📅 Revenus des 30 derniers jours:');
      last30Days.forEach(day => {
        if (day.amount > 0) {
          console.log(`  ${day.date}: ${day.amount.toFixed(2)}€ (${day.count} factures)`);
        }
      });
      
      const totalRevenue = last30Days.reduce((sum, day) => sum + day.amount, 0);
      console.log(`\n💰 Revenus totaux (30 jours): ${totalRevenue.toFixed(2)}€`);
      
    } else {
      console.log('\n📊 Aucune facture trouvée - Le graphique utilisera des données de démonstration');
      console.log('💡 Les données de démonstration incluent:');
      console.log('   - Tendance croissante générale');
      console.log('   - Variations hebdomadaires (weekends plus faibles)');
      console.log('   - Pics occasionnels (nouvelles collections)');
      console.log('   - Creux occasionnels');
      console.log('   - Variations aléatoires réalistes');
    }

    console.log('\n🎯 Le graphique devrait maintenant afficher une courbe visible !');
    console.log('🌐 Vérifiez sur: http://localhost:3000/dashboard');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

testRevenueData();
