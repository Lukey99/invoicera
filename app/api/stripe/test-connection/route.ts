import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';

/**
 * 🧪 Test de connexion Stripe pour Invoicera
 * Vérifie que la connexion Stripe fonctionne correctement
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Test de connexion Stripe...');

    // 1. 🔑 Vérifier la configuration
    const hasSecretKey = !!process.env.STRIPE_SECRET_KEY;
    const hasWebhookSecret = !!process.env.STRIPE_WEBHOOK_SECRET;
    
    console.log('🔑 Configuration:', {
      hasSecretKey,
      hasWebhookSecret,
      keyPrefix: process.env.STRIPE_SECRET_KEY?.substring(0, 7) + '...'
    });

    if (!hasSecretKey) {
      return NextResponse.json({
        success: false,
        error: 'STRIPE_SECRET_KEY manquante',
        details: 'Vérifiez votre fichier .env.local'
      }, { status: 400 });
    }

    // 2. 🎯 Test de connexion basique
    console.log('🎯 Test de connexion Stripe...');
    const account = await stripe.accounts.retrieve();
    
    console.log('✅ Connexion Stripe réussie:', {
      accountId: account.id,
      country: account.country,
      type: account.type,
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled
    });

    // 3. 📊 Récupérer quelques données de test
    console.log('📊 Récupération des données de test...');
    
    // Clients
    const customers = await stripe.customers.list({ limit: 5 });
    console.log('👥 Clients trouvés:', customers.data.length);

    // Paiements récents
    const paymentIntents = await stripe.paymentIntents.list({ limit: 5 });
    console.log('💳 Paiements trouvés:', paymentIntents.data.length);

    // Factures récentes
    const invoices = await stripe.invoices.list({ limit: 5 });
    console.log('🧾 Factures trouvées:', invoices.data.length);

    // 4. 🎯 Test de création d'un client de test
    console.log('🎯 Test de création d\'un client de test...');
    const testCustomer = await stripe.customers.create({
      email: 'test-invoicera@example.com',
      name: 'Test Invoicera',
      metadata: {
        source: 'invoicera_test',
        created_at: new Date().toISOString()
      }
    });
    console.log('✅ Client de test créé:', testCustomer.id);

    // 5. 🧹 Nettoyer le client de test
    await stripe.customers.del(testCustomer.id);
    console.log('🧹 Client de test supprimé');

    // 6. 📈 Résumé des tests
    const testResults = {
      success: true,
      connection: {
        accountId: account.id,
        country: account.country,
        type: account.type,
        chargesEnabled: account.charges_enabled,
        payoutsEnabled: account.payouts_enabled,
        webhookSecretConfigured: hasWebhookSecret
      },
      data: {
        customersCount: customers.data.length,
        paymentIntentsCount: paymentIntents.data.length,
        invoicesCount: invoices.data.length
      },
      tests: {
        connectionTest: '✅ Réussi',
        dataRetrievalTest: '✅ Réussi',
        customerCreationTest: '✅ Réussi',
        customerDeletionTest: '✅ Réussi'
      },
      timestamp: new Date().toISOString()
    };

    console.log('🎉 Tous les tests Stripe ont réussi !');
    return NextResponse.json(testResults);

  } catch (error) {
    console.error('❌ Erreur test Stripe:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur de connexion Stripe',
      details: error instanceof Error ? error.message : 'Erreur inconnue',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
