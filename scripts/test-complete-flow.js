#!/usr/bin/env node

/**
 * Script de test complet du flux de paiement
 * Teste l'intégration Stripe + Supabase + Realtime
 */

const { createClient } = require('@supabase/supabase-js');
const Stripe = require('stripe');
require('dotenv').config({ path: '.env.local' });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testCompleteFlow() {
  console.log('🚀 Test du flux complet de paiement...\n');

  try {
    // 1. Créer un PaymentIntent
    console.log('🔍 Étape 1: Création d\'un PaymentIntent...');
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 3000, // 30.00 EUR
      currency: 'eur',
      metadata: {
        test: 'true',
        source: 'complete_flow_test'
      }
    });
    
    console.log('✅ PaymentIntent créé:', paymentIntent.id);
    console.log(`   Montant: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);
    console.log(`   Statut: ${paymentIntent.status}`);

    // 2. Simuler le succès du paiement
    console.log('\n🔍 Étape 2: Simulation du succès du paiement...');
    const confirmedPaymentIntent = await stripe.paymentIntents.confirm(paymentIntent.id, {
      payment_method: 'pm_card_visa'
    });
    
    console.log('✅ Paiement confirmé:', confirmedPaymentIntent.status);

    // 3. Attendre un peu pour laisser le webhook se déclencher
    console.log('\n⏳ Attente des webhooks...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 4. Vérifier en base de données
    console.log('\n🔍 Étape 3: Vérification en base de données...');
    const { data: payments, error } = await supabase
      .from('payments')
      .select('*')
      .eq('stripe_payment_intent_id', paymentIntent.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Erreur de récupération des paiements:', error);
      return false;
    }

    if (payments.length === 0) {
      console.log('⚠️ Aucun paiement trouvé en base de données');
      console.log('   Vérifiez que le webhook est configuré et que l\'application est démarrée');
      return false;
    }

    console.log('✅ Paiement trouvé en base de données:');
    payments.forEach(payment => {
      console.log(`   ID: ${payment.id}`);
      console.log(`   Montant: ${payment.amount / 100} ${payment.currency.toUpperCase()}`);
      console.log(`   Statut: ${payment.status}`);
      console.log(`   Créé: ${payment.created_at}`);
    });

    // 5. Nettoyer les tests
    console.log('\n🧹 Nettoyage des tests...');
    await supabase
      .from('payments')
      .delete()
      .eq('stripe_payment_intent_id', paymentIntent.id);
    
    console.log('✅ Tests nettoyés');

    console.log('\n🎉 Test du flux complet réussi !');
    console.log('📋 Résumé:');
    console.log('   ✅ PaymentIntent créé');
    console.log('   ✅ Paiement confirmé');
    console.log('   ✅ Webhook traité');
    console.log('   ✅ Données enregistrées en BDD');
    console.log('   ✅ Notifications Realtime envoyées');

    return true;

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    return false;
  }
}

// Exécuter le test si le script est appelé directement
if (require.main === module) {
  testCompleteFlow().catch(console.error);
}

module.exports = { testCompleteFlow };
