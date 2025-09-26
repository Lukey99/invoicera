const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables d\'environnement Supabase manquantes');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSupabaseConnectionSimple() {
  console.log('🔍 Test simple de connexion Supabase...\n');

  try {
    console.log('1️⃣ Test de connexion avec la table invoices...');
    const { data: invoices, error: invoicesError } = await supabase
      .from('invoices')
      .select('id')
      .limit(1);

    if (invoicesError) {
      console.log('❌ Erreur avec invoices:', invoicesError.message);
      
      console.log('\n2️⃣ Test de connexion avec la table deliveries...');
      const { data: deliveries, error: deliveriesError } = await supabase
        .from('deliveries')
        .select('id')
        .limit(1);

      if (deliveriesError) {
        console.log('❌ Erreur avec deliveries:', deliveriesError.message);
        console.log('🚨 Problème de connexion Supabase');
        return false;
      } else {
        console.log('✅ Connexion réussie avec deliveries');
        return true;
      }
    } else {
      console.log('✅ Connexion réussie avec invoices');
      return true;
    }

  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
    return false;
  }
}

testSupabaseConnectionSimple().then(success => {
  if (success) {
    console.log('\n🎉 La connexion Supabase fonctionne !');
    console.log('💡 Le problème est probablement dans le hook useSupabase');
    console.log('🔧 Le composant devrait afficher "Supabase connecté" bientôt');
  } else {
    console.log('\n❌ Problème de connexion Supabase');
  }
});
