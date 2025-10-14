#!/usr/bin/env node

/**
 * Script pour tester RLS sur la table payments
 * Teste avec les clés anonyme et service_role
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testRLS() {
  console.log('🔍 Test des permissions RLS sur la table payments...\n');

  // Client avec clé anonyme (frontend)
  const supabaseAnon = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // Client avec clé service (webhook)
  const supabaseService = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // 1. Test de lecture avec clé anonyme
    console.log('🔍 Test 1: Lecture avec clé anonyme (frontend)...');
    const { data: readData, error: readError } = await supabaseAnon
      .from('payments')
      .select('*')
      .limit(1);
    
    if (readError) {
      console.error('❌ Erreur de lecture avec clé anonyme:', readError.message);
    } else {
      console.log('✅ Lecture avec clé anonyme réussie');
    }

    // 2. Test d'insertion avec clé service (webhook)
    console.log('\n🔍 Test 2: Insertion avec clé service (webhook)...');
    const testPayment = {
      stripe_payment_intent_id: `rls_test_${Date.now()}`,
      amount: 2000,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test_client_secret',
      metadata: { test: 'rls_test' }
    };

    const { data: insertData, error: insertError } = await supabaseService
      .from('payments')
      .insert(testPayment)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Erreur d\'insertion avec clé service:', insertError.message);
    } else {
      console.log('✅ Insertion avec clé service réussie');
      console.log(`   Paiement créé: ${insertData.id}`);

      // 3. Test de lecture du paiement inséré avec clé anonyme
      console.log('\n🔍 Test 3: Lecture du nouveau paiement avec clé anonyme...');
      const { data: newPayment, error: newPaymentError } = await supabaseAnon
        .from('payments')
        .select('*')
        .eq('id', insertData.id)
        .single();

      if (newPaymentError) {
        console.error('❌ Erreur de lecture du nouveau paiement:', newPaymentError.message);
      } else {
        console.log('✅ Lecture du nouveau paiement réussie');
        console.log(`   Montant: ${newPayment.amount / 100} ${newPayment.currency.toUpperCase()}`);
      }

      // 4. Nettoyer le test
      console.log('\n🧹 Nettoyage...');
      await supabaseService
        .from('payments')
        .delete()
        .eq('id', insertData.id);
      console.log('✅ Test nettoyé');
    }

    // 5. Test Realtime avec clé anonyme
    console.log('\n🔍 Test 4: Realtime avec clé anonyme...');
    let realtimeReceived = false;
    
    const channel = supabaseAnon
      .channel('rls_test')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          console.log('🎉 Notification Realtime reçue !');
          console.log('   Nouveau paiement:', payload.new);
          realtimeReceived = true;
        }
      )
      .subscribe((status) => {
        console.log(`📡 Statut Realtime: ${status}`);
      });

    // Attendre la connexion
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Insérer un paiement avec service_role
    const realtimePayment = {
      stripe_payment_intent_id: `realtime_test_${Date.now()}`,
      amount: 3000,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test',
      metadata: { test: 'realtime' }
    };

    const { data: realtimeInsert, error: realtimeInsertError } = await supabaseService
      .from('payments')
      .insert(realtimePayment)
      .select()
      .single();

    if (realtimeInsertError) {
      console.error('❌ Erreur d\'insertion pour test Realtime:', realtimeInsertError.message);
    } else {
      console.log('✅ Paiement inséré pour test Realtime');
      
      // Attendre la notification
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (realtimeReceived) {
        console.log('✅ Realtime fonctionne !');
      } else {
        console.log('❌ Realtime ne fonctionne pas');
      }

      // Nettoyer
      await supabaseService
        .from('payments')
        .delete()
        .eq('id', realtimeInsert.id);
    }

    supabaseAnon.removeChannel(channel);

    console.log('\n🎉 Tests RLS terminés !');
    return true;

  } catch (error) {
    console.error('❌ Erreur lors des tests RLS:', error.message);
    return false;
  }
}

// Exécuter les tests si le script est appelé directement
if (require.main === module) {
  testRLS().catch(console.error);
}

module.exports = { testRLS };
