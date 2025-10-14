#!/usr/bin/env node

/**
 * Script de test pour vérifier l'affichage en temps réel
 * Simule l'insertion d'un paiement et vérifie les notifications
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testRealtimeDisplay() {
  console.log('🔍 Test de l\'affichage en temps réel...\n');

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  try {
    // 1. Vérifier la connexion
    console.log('🔍 Étape 1: Vérification de la connexion...');
    const { data: testData, error: testError } = await supabase
      .from('payments')
      .select('count')
      .limit(1);
    
    if (testError) {
      console.error('❌ Erreur de connexion:', testError.message);
      return false;
    }
    console.log('✅ Connexion Supabase réussie');

    // 2. Insérer un paiement de test
    console.log('\n🔍 Étape 2: Insertion d\'un paiement de test...');
    const testPayment = {
      stripe_payment_intent_id: `test_pi_${Date.now()}`,
      amount: 5000, // 50.00 EUR
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test_client_secret',
      metadata: { 
        test: true, 
        source: 'realtime_display_test',
        timestamp: new Date().toISOString()
      }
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

    console.log('✅ Paiement de test inséré:');
    console.log(`   ID: ${insertedPayment.id}`);
    console.log(`   Montant: ${insertedPayment.amount / 100} ${insertedPayment.currency.toUpperCase()}`);
    console.log(`   Statut: ${insertedPayment.status}`);
    console.log(`   Créé: ${insertedPayment.created_at}`);

    // 3. Attendre un peu pour voir si Realtime fonctionne
    console.log('\n⏳ Attente de 5 secondes pour observer les notifications...');
    console.log('👀 Regardez votre interface web - vous devriez voir une notification apparaître !');
    
    await new Promise(resolve => setTimeout(resolve, 5000));

    // 4. Vérifier que le paiement est bien en base
    console.log('\n🔍 Étape 3: Vérification en base de données...');
    const { data: allPayments, error: fetchError } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    if (fetchError) {
      console.error('❌ Erreur de récupération:', fetchError.message);
      return false;
    }

    console.log('✅ Paiements en base de données:');
    allPayments.forEach((payment, index) => {
      console.log(`   ${index + 1}. ${payment.amount / 100} ${payment.currency.toUpperCase()} - ${payment.status} (${payment.created_at})`);
    });

    // 5. Nettoyer le test
    console.log('\n🧹 Nettoyage du test...');
    await supabase
      .from('payments')
      .delete()
      .eq('id', insertedPayment.id);
    
    console.log('✅ Test nettoyé');

    console.log('\n🎉 Test terminé !');
    console.log('📋 Si vous n\'avez pas vu de notification en temps réel, vérifiez :');
    console.log('   1. Que l\'application Next.js est démarrée (npm run dev)');
    console.log('   2. Que vous êtes sur la page dashboard');
    console.log('   3. Que Realtime est activé sur la table payments dans Supabase');
    console.log('   4. Que les variables d\'environnement sont correctes');

    return true;

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    return false;
  }
}

// Exécuter le test si le script est appelé directement
if (require.main === module) {
  testRealtimeDisplay().catch(console.error);
}

module.exports = { testRealtimeDisplay };
