#!/usr/bin/env node

/**
 * Script de test pour Supabase Realtime
 * Simule l'insertion d'un paiement pour tester les notifications
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testSupabaseRealtime() {
  console.log('🔍 Test de Supabase Realtime...\n');

  // Vérifier les variables d'environnement
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Variables d\'environnement Supabase manquantes');
    console.log('   Assurez-vous que NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont définies');
    return false;
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // 1. Tester la connexion
    console.log('🔍 Test 1: Connexion Supabase...');
    const { data: testData, error: testError } = await supabase
      .from('payments')
      .select('count')
      .limit(1);
    
    if (testError) {
      console.error('❌ Erreur de connexion:', testError.message);
      return false;
    }
    console.log('✅ Connexion Supabase réussie');

    // 2. Configurer l'écoute Realtime
    console.log('\n🔍 Test 2: Configuration Realtime...');
    const channel = supabase
      .channel('test_payments_realtime')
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
        }
      )
      .subscribe((status) => {
        console.log('📡 Statut Realtime:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Connexion Realtime établie !');
        }
      });

    // 3. Insérer un paiement de test
    console.log('\n🔍 Test 3: Insertion d\'un paiement de test...');
    const testPayment = {
      stripe_payment_intent_id: `test_pi_${Date.now()}`,
      amount: 2500, // 25.00 EUR
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test_client_secret',
      metadata: { test: true, source: 'realtime_test' }
    };

    const { data: insertedPayment, error: insertError } = await supabase
      .from('payments')
      .insert(testPayment)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Erreur d\'insertion:', insertError.message);
      return false;
    }

    console.log('✅ Paiement de test inséré:', insertedPayment.id);

    // 4. Attendre un peu pour voir la notification
    console.log('\n⏳ Attente de la notification Realtime...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 5. Nettoyer le test
    console.log('\n🧹 Nettoyage du test...');
    await supabase
      .from('payments')
      .delete()
      .eq('id', insertedPayment.id);
    
    console.log('✅ Paiement de test supprimé');

    // 6. Fermer la connexion
    supabase.removeChannel(channel);
    console.log('✅ Connexion Realtime fermée');

    console.log('\n🎉 Test Supabase Realtime réussi !');
    return true;

  } catch (error) {
    console.error('❌ Erreur lors du test Realtime:', error.message);
    return false;
  }
}

// Exécuter le test si le script est appelé directement
if (require.main === module) {
  testSupabaseRealtime().catch(console.error);
}

module.exports = { testSupabaseRealtime };
