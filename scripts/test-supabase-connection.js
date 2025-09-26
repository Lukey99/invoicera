#!/usr/bin/env node

/**
 * Script de test pour vérifier la connexion Supabase
 * Usage: node scripts/test-supabase-connection.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testSupabaseConnection() {
  console.log('🔍 Test de connexion Supabase...\n');

  // Vérifier les variables d'environnement
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Variables d\'environnement manquantes !');
    console.error('Veuillez créer un fichier .env.local avec :');
    console.error('NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url');
    console.error('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=your_supabase_anon_key');
    process.exit(1);
  }

  if (supabaseUrl === 'your_supabase_project_url' || supabaseKey === 'your_supabase_anon_key') {
    console.error('❌ Veuillez remplacer les valeurs par défaut par vos vraies clés Supabase !');
    process.exit(1);
  }

  console.log('✅ Variables d\'environnement trouvées');
  console.log(`   URL: ${supabaseUrl}`);
  console.log(`   Key: ${supabaseKey.substring(0, 20)}...`);

  try {
    // Créer le client Supabase
    const supabase = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Client Supabase créé');

    // Tester la connexion en récupérant les informations du projet
    const { data, error } = await supabase.from('_supabase_migrations').select('*').limit(1);
    
    if (error) {
      // Si la table n'existe pas, c'est normal, on teste autre chose
      console.log('ℹ️  Table _supabase_migrations non accessible (normal)');
      
      // Tester avec une requête simple
      const { data: healthCheck, error: healthError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .limit(1);
      
      if (healthError) {
        console.log('ℹ️  Test alternatif...');
        
        // Dernier test : vérifier l'URL
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
          }
        });
        
        if (response.ok) {
          console.log('✅ Connexion Supabase réussie !');
          console.log('🎉 Votre projet est prêt à être utilisé');
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
      } else {
        console.log('✅ Connexion Supabase réussie !');
        console.log('🎉 Votre projet est prêt à être utilisé');
      }
    } else {
      console.log('✅ Connexion Supabase réussie !');
      console.log('🎉 Votre projet est prêt à être utilisé');
    }

  } catch (error) {
    console.error('❌ Erreur de connexion Supabase :');
    console.error(`   ${error.message}`);
    console.error('\n💡 Vérifiez que :');
    console.error('   1. Vos clés Supabase sont correctes');
    console.error('   2. Votre projet Supabase est actif');
    console.error('   3. Votre connexion internet fonctionne');
    process.exit(1);
  }
}

// Exécuter le test
testSupabaseConnection();
