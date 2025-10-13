import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';

/**
 * 📊 API pour récupérer des données Stripe en temps réel
 * Montre les vraies données de votre compte Stripe
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📊 Récupération des données Stripe en temps réel...');

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    // 1. 🎯 Informations du compte
    const account = await stripe.accounts.retrieve();
    console.log('✅ Compte récupéré:', account.id);

    // 2. 👥 Clients récents
    const customers = await stripe.customers.list({ 
      limit,
      created: { gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000) } // 30 derniers jours
    });
    console.log('👥 Clients récents:', customers.data.length);

    // 3. 💳 Paiements récents
    const paymentIntents = await stripe.paymentIntents.list({ 
      limit,
      created: { gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000) }
    });
    console.log('💳 Paiements récents:', paymentIntents.data.length);

    // 4. 🧾 Factures récentes
    const invoices = await stripe.invoices.list({ 
      limit,
      created: { gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000) }
    });
    console.log('🧾 Factures récentes:', invoices.data.length);

    // 5. 📈 Abonnements actifs
    const subscriptions = await stripe.subscriptions.list({ 
      limit,
      status: 'active'
    });
    console.log('📈 Abonnements actifs:', subscriptions.data.length);

    // 6. 🎯 Produits disponibles
    const products = await stripe.products.list({ 
      limit: 5,
      active: true
    });
    console.log('🎯 Produits:', products.data.length);

    // 7. 📊 Calculer les métriques
    const totalRevenue = paymentIntents.data
      .filter(pi => pi.status === 'succeeded')
      .reduce((sum, pi) => sum + pi.amount, 0);

    const successRate = paymentIntents.data.length > 0 
      ? (paymentIntents.data.filter(pi => pi.status === 'succeeded').length / paymentIntents.data.length) * 100
      : 0;

    const response = {
      success: true,
      account: {
        id: account.id,
        country: account.country,
        type: account.type,
        chargesEnabled: account.charges_enabled,
        payoutsEnabled: account.payouts_enabled,
        detailsSubmitted: account.details_submitted,
        defaultCurrency: account.default_currency
      },
      data: {
        customers: customers.data.map(customer => ({
          id: customer.id,
          email: customer.email,
          name: customer.name,
          created: new Date(customer.created * 1000).toISOString(),
          balance: customer.balance,
          currency: customer.currency
        })),
        paymentIntents: paymentIntents.data.map(pi => ({
          id: pi.id,
          amount: pi.amount,
          currency: pi.currency,
          status: pi.status,
          created: new Date(pi.created * 1000).toISOString(),
          customer: pi.customer,
          description: pi.description
        })),
        invoices: invoices.data.map(invoice => ({
          id: invoice.id,
          number: invoice.number,
          amountPaid: invoice.amount_paid,
          amountDue: invoice.amount_due,
          currency: invoice.currency,
          status: invoice.status,
          created: new Date(invoice.created * 1000).toISOString(),
          customer: invoice.customer,
          hostedInvoiceUrl: invoice.hosted_invoice_url
        })),
        subscriptions: subscriptions.data.map(sub => ({
          id: sub.id,
          status: sub.status,
          currentPeriodStart: new Date(sub.current_period_start * 1000).toISOString(),
          currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
          customer: sub.customer,
          items: sub.items.data.map(item => ({
            priceId: item.price.id,
            quantity: item.quantity
          }))
        })),
        products: products.data.map(product => ({
          id: product.id,
          name: product.name,
          description: product.description,
          active: product.active,
          created: new Date(product.created * 1000).toISOString(),
          metadata: product.metadata
        }))
      },
      metrics: {
        totalCustomers: customers.data.length,
        totalPaymentIntents: paymentIntents.data.length,
        totalInvoices: invoices.data.length,
        totalSubscriptions: subscriptions.data.length,
        totalProducts: products.data.length,
        totalRevenue: totalRevenue,
        successRate: Math.round(successRate * 100) / 100,
        averageTransactionValue: paymentIntents.data.length > 0 
          ? Math.round(totalRevenue / paymentIntents.data.length)
          : 0
      },
      timestamp: new Date().toISOString()
    };

    console.log('🎉 Données Stripe récupérées avec succès !');
    return NextResponse.json(response);

  } catch (error) {
    console.error('❌ Erreur récupération données Stripe:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur récupération données Stripe',
      details: error instanceof Error ? error.message : 'Erreur inconnue',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
