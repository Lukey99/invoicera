#!/usr/bin/env node

/**
 * Test simple de Realtime
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function simpleRealtimeTest() {
  console.log('🔍 Test simple de Realtime...\n');

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const supabaseService = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // 1. Configurer l'écoute Realtime
    console.log('🔍 Configuration de l\'écoute Realtime...');
    let notificationReceived = false;
    let notificationCount = 0;

    const channel = supabase
      .channel('simple_test')
      .on(
        'postgres_changes',
        {
          event: '*', // Tous les événements
          schema: 'public',
          table: 'payments',
        },
        (payload) => {
          notificationCount++;
          console.log(`🎉 Notification #${notificationCount} reçue !`);
          console.log(`   Type: ${payload.eventType}`);
          console.log(`   Nouveau:`, payload.new);
          console.log(`   Ancien:`, payload.old);
          notificationReceived = true;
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

    // Attendre la connexion
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 2. Insérer un paiement
    console.log('\n🔍 Insertion d\'un paiement...');
    const testPayment = {
      stripe_payment_intent_id: `simple_test_${Date.now()}`,
      amount: 1000,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test',
      metadata: { test: 'simple_realtime' }
    };

    const { data: insertedPayment, error: insertError } = await supabaseService
      .from('payments')
      .insert(testPayment)
      .select()
      .single();

    if (insertError) {
      console.error('❌ Erreur d\'insertion:', insertError.message);
      return false;
    }

    console.log('✅ Paiement inséré:', insertedPayment.id);

    // 3. Attendre les notifications
    console.log('\n⏳ Attente des notifications (5 secondes)...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    // 4. Mettre à jour le paiement
    console.log('\n🔍 Mise à jour du paiement...');
    const { error: updateError } = await supabaseService
      .from('payments')
      .update({ status: 'completed' })
      .eq('id', insertedPayment.id);

    if (updateError) {
      console.error('❌ Erreur de mise à jour:', updateError.message);
    } else {
      console.log('✅ Paiement mis à jour');
    }

    // 5. Attendre encore
    console.log('\n⏳ Attente des notifications de mise à jour (3 secondes)...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 6. Supprimer le paiement
    console.log('\n🔍 Suppression du paiement...');
    const { error: deleteError } = await supabaseService
      .from('payments')
      .delete()
      .eq('id', insertedPayment.id);

    if (deleteError) {
      console.error('❌ Erreur de suppression:', deleteError.message);
    } else {
      console.log('✅ Paiement supprimé');
    }

    // 7. Attendre les notifications de suppression
    console.log('\n⏳ Attente des notifications de suppression (3 secondes)...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 8. Résultats
    console.log('\n📊 Résultats:');
    console.log(`   Notifications reçues: ${notificationCount}`);
    console.log(`   Realtime fonctionne: ${notificationReceived ? '✅ OUI' : '❌ NON'}`);

    if (!notificationReceived) {
      console.log('\n💡 Solutions possibles:');
      console.log('   1. Exécutez scripts/force-enable-realtime.sql dans Supabase');
      console.log('   2. Vérifiez que Realtime est activé dans Supabase Dashboard');
      console.log('   3. Vérifiez les variables d\'environnement');
    }

    // Nettoyer
    supabase.removeChannel(channel);
    console.log('\n✅ Test terminé');

    return notificationReceived;

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    return false;
  }
}

// Exécuter le test si le script est appelé directement
if (require.main === module) {
  simpleRealtimeTest().catch(console.error);
}

module.exports = { simpleRealtimeTest };
