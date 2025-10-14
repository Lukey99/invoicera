#!/usr/bin/env node

/**
 * Script de test pour l'intégration Stripe
 * Teste les webhooks et l'enregistrement en base de données
 */

const Stripe = require('stripe');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Configuration
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testStripeConnection() {
  console.log('🔍 Test de la connexion Stripe...');
  
  try {
    const account = await stripe.accounts.retrieve();
    console.log('✅ Connexion Stripe réussie');
    console.log(`   Compte: ${account.id}`);
    console.log(`   Pays: ${account.country}`);
    console.log(`   Devise: ${account.default_currency}`);
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion Stripe:', error.message);
    return false;
  }
}

async function testSupabaseConnection() {
  console.log('🔍 Test de la connexion Supabase...');
  
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Erreur de connexion Supabase:', error.message);
      return false;
    }
    
    console.log('✅ Connexion Supabase réussie');
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion Supabase:', error.message);
    return false;
  }
}

async function testPaymentIntentCreation() {
  console.log('🔍 Test de création d\'un PaymentIntent...');
  
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 2000, // 20.00 EUR
      currency: 'eur',
      metadata: {
        test: 'true',
        source: 'integration_test'
      }
    });
    
    console.log('✅ PaymentIntent créé avec succès');
    console.log(`   ID: ${paymentIntent.id}`);
    console.log(`   Montant: ${paymentIntent.amount / 100} ${paymentIntent.currency.toUpperCase()}`);
    console.log(`   Statut: ${paymentIntent.status}`);
    
    return paymentIntent;
  } catch (error) {
    console.error('❌ Erreur de création PaymentIntent:', error.message);
    return null;
  }
}

async function testWebhookEndpoint() {
  console.log('🔍 Test du webhook endpoint...');
  
  try {
    const response = await fetch('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'stripe-signature': 'test-signature'
      },
      body: JSON.stringify({ test: true })
    });
    
    if (response.status === 400) {
      console.log('✅ Webhook endpoint accessible (erreur de signature attendue)');
      return true;
    } else {
      console.log(`⚠️ Webhook endpoint répond avec le statut: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.error('❌ Erreur de test du webhook:', error.message);
    return false;
  }
}

async function testDatabaseInsert() {
  console.log('🔍 Test d\'insertion en base de données...');
  
  try {
    const testPayment = {
      stripe_payment_intent_id: `test_pi_${Date.now()}`,
      amount: 1500,
      currency: 'eur',
      status: 'succeeded',
      client_secret: 'test_client_secret',
      metadata: { test: true, source: 'integration_test' }
    };
    
    const { data, error } = await supabase
      .from('payments')
      .insert(testPayment)
      .select()
      .single();
    
    if (error) {
      console.error('❌ Erreur d\'insertion en base:', error.message);
      return false;
    }
    
    console.log('✅ Paiement test inséré en base de données');
    console.log(`   ID: ${data.id}`);
    
    // Nettoyer le test
    await supabase
      .from('payments')
      .delete()
      .eq('id', data.id);
    
    console.log('✅ Paiement test supprimé');
    return true;
  } catch (error) {
    console.error('❌ Erreur de test de base de données:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Démarrage des tests d\'intégration Stripe...\n');
  
  const results = {
    stripe: await testStripeConnection(),
    supabase: await testSupabaseConnection(),
    paymentIntent: await testPaymentIntentCreation(),
    webhook: await testWebhookEndpoint(),
    database: await testDatabaseInsert()
  };
  
  console.log('\n📊 Résultats des tests:');
  console.log('========================');
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅' : '❌';
    console.log(`${status} ${test}: ${passed ? 'PASSÉ' : 'ÉCHOUÉ'}`);
  });
  
  const allPassed = Object.values(results).every(result => result === true);
  
  if (allPassed) {
    console.log('\n🎉 Tous les tests sont passés ! L\'intégration Stripe est prête.');
  } else {
    console.log('\n⚠️ Certains tests ont échoué. Vérifiez la configuration.');
  }
  
  return allPassed;
}

// Exécuter les tests si le script est appelé directement
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests };
