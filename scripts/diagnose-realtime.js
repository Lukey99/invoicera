#!/usr/bin/env node

/**
 * Script de diagnostic pour Supabase Realtime
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function diagnoseRealtime() {
  console.log('🔍 Diagnostic Supabase Realtime...\n');

  // 1. Vérifier les variables d'environnement
  console.log('📋 Variables d\'environnement:');
  console.log(`   NEXT_PUBLIC_SUPABASE_URL: ${process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Définie' : '❌ Manquante'}`);
  console.log(`   NEXT_PUBLIC_SUPABASE_ANON_KEY: ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Définie' : '❌ Manquante'}`);
  console.log(`   SUPABASE_SERVICE_ROLE_KEY: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Définie' : '❌ Manquante'}\n`);

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error('❌ Variables d\'environnement Supabase manquantes');
    return false;
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  try {
    // 2. Tester la connexion
    console.log('🔍 Test de connexion...');
    const { data: testData, error: testError } = await supabase
      .from('payments')
      .select('count')
      .limit(1);
    
    if (testError) {
      console.error('❌ Erreur de connexion:', testError.message);
      return false;
    }
    console.log('✅ Connexion Supabase réussie');

    // 3. Tester Realtime
    console.log('\n🔍 Test de Realtime...');
    let realtimeWorking = false;
    
    const channel = supabase
      .channel('diagnostic_test')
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
          realtimeWorking = true;
        }
      )
      .subscribe((status) => {
        console.log(`📡 Statut Realtime: ${status}`);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Connexion Realtime établie !');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Erreur de connexion Realtime');
        }
      });

    // Attendre un peu pour la connexion
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 4. Insérer un paiement de test
    console.log('\n🔍 Insertion d\'un paiement de test...');
    const testPayment = {
      stripe_payment_intent_id: `diagnostic_pi_${Date.now()}`,
      amount: 1000,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test',
      metadata: { test: true }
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

    // 5. Attendre la notification
    console.log('\n⏳ Attente de la notification Realtime...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 6. Vérifier le résultat
    if (realtimeWorking) {
      console.log('✅ Realtime fonctionne correctement !');
    } else {
      console.log('❌ Realtime ne fonctionne pas');
      console.log('💡 Solutions possibles :');
      console.log('   1. Vérifiez que Realtime est activé sur la table payments dans Supabase');
      console.log('   2. Vérifiez que vous utilisez la bonne URL Supabase');
      console.log('   3. Vérifiez que la table payments existe');
    }

    // 7. Nettoyer
    await supabase
      .from('payments')
      .delete()
      .eq('id', insertedPayment.id);
    
    supabase.removeChannel(channel);
    console.log('✅ Test nettoyé');

    return realtimeWorking;

  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error.message);
    return false;
  }
}

// Exécuter le diagnostic si le script est appelé directement
if (require.main === module) {
  diagnoseRealtime().catch(console.error);
}

module.exports = { diagnoseRealtime };
