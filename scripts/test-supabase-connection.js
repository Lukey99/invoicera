#!/usr/bin/env node

/**
 * Script de test pour diagnostiquer les problèmes de connexion Supabase
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testSupabaseConnection() {
  console.log('🔍 Test de connexion Supabase...\n');
  
  // Vérifier les variables d'environnement
  console.log('📋 Variables d\'environnement:');
  console.log(`   NEXT_PUBLIC_SUPABASE_URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Définie' : '❌ Manquante'}`);
  console.log(`   SUPABASE_SERVICE_ROLE_KEY: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Définie' : '❌ Manquante'}`);
  console.log(`   NEXT_PUBLIC_SUPABASE_ANON_KEY: ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Définie' : '❌ Manquante'}\n`);

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Variables d\'environnement Supabase manquantes');
    return false;
  }

  // Créer le client Supabase
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // Test 1: Connexion de base
    console.log('🔍 Test 1: Connexion de base...');
    const { data: healthCheck, error: healthError } = await supabase
      .from('_supabase_migrations')
      .select('version')
      .limit(1);
    
    if (healthError) {
      console.log('⚠️ Table _supabase_migrations non accessible, test avec une autre table...');
    } else {
      console.log('✅ Connexion de base réussie');
    }

    // Test 2: Vérifier les tables existantes
    console.log('\n🔍 Test 2: Tables existantes...');
    const { data: tables, error: tablesError } = await supabase
      .rpc('get_table_names');
    
    if (tablesError) {
      console.log('⚠️ Impossible de lister les tables via RPC, test manuel...');
      
      // Test manuel avec les tables connues
      const knownTables = ['invoices', 'clients', 'deliveries', 'payments'];
      for (const tableName of knownTables) {
        try {
          const { error } = await supabase
            .from(tableName)
            .select('count')
            .limit(1);
          
          if (error) {
            console.log(`   ❌ Table '${tableName}': ${error.message}`);
          } else {
            console.log(`   ✅ Table '${tableName}': Accessible`);
          }
        } catch (err) {
          console.log(`   ❌ Table '${tableName}': ${err.message}`);
        }
      }
    } else {
      console.log('✅ Tables accessibles:', tables);
    }

    // Test 3: Test spécifique de la table payments
    console.log('\n🔍 Test 3: Table payments...');
    const { data: paymentsTest, error: paymentsError } = await supabase
      .from('payments')
      .select('count')
      .limit(1);
    
    if (paymentsError) {
      console.log(`❌ Table 'payments' non accessible: ${paymentsError.message}`);
      console.log('\n💡 Solution: Exécutez le script SQL dans le dashboard Supabase');
      console.log('   1. Allez sur https://supabase.com/dashboard');
      console.log('   2. Sélectionnez votre projet');
      console.log('   3. Allez dans SQL Editor');
      console.log('   4. Copiez et exécutez le contenu de scripts/create-payments-table.sql');
      return false;
    } else {
      console.log('✅ Table payments accessible');
    }

    // Test 4: Test d'insertion
    console.log('\n🔍 Test 4: Test d\'insertion...');
    const testPayment = {
      stripe_payment_intent_id: `test_pi_${Date.now()}`,
      amount: 1000,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test_client_secret',
      metadata: { test: true }
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('payments')
      .insert(testPayment)
      .select()
      .single();
    
    if (insertError) {
      console.log(`❌ Erreur d'insertion: ${insertError.message}`);
      return false;
    } else {
      console.log('✅ Insertion réussie:', insertData.id);
      
      // Nettoyer le test
      await supabase
        .from('payments')
        .delete()
        .eq('id', insertData.id);
      console.log('✅ Test nettoyé');
    }

    console.log('\n🎉 Tous les tests Supabase sont passés !');
    return true;

  } catch (error) {
    console.error('❌ Erreur de test Supabase:', error.message);
    return false;
  }
}

// Exécuter le test si le script est appelé directement
if (require.main === module) {
  testSupabaseConnection().catch(console.error);
}

module.exports = { testSupabaseConnection };
