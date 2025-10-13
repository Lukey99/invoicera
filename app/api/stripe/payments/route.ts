import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';

/**
 * 🎯 API dédiée pour les paiements Stripe
 * Retourne les paiements dans le format attendu par useSmartPayments
 */
export async function GET(request: NextRequest) {
  try {
    console.log('💳 Récupération des paiements Stripe...');

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    // Récupérer les PaymentIntents récents
    const paymentIntents = await stripe.paymentIntents.list({ 
      limit,
      created: { gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000) } // 30 derniers jours
    });

    // Récupérer les factures récentes
    const invoices = await stripe.invoices.list({ 
      limit,
      created: { gte: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000) }
    });

    // Formater les PaymentIntents
    const formattedPayments = paymentIntents.data.map(pi => ({
      id: pi.id,
      amount: pi.amount,
      currency: pi.currency,
      status: pi.status as 'succeeded' | 'pending' | 'failed',
      customer: pi.customer as string,
      created_at: new Date(pi.created * 1000).toISOString(),
      updated_at: new Date(pi.created * 1000).toISOString(),
      metadata: pi.metadata || {},
    }));

    // Formater les factures comme des paiements
    const formattedInvoices = invoices.data.map(invoice => ({
      id: `invoice_${invoice.id}`,
      amount: invoice.amount_due,
      currency: invoice.currency,
      status: invoice.status === 'paid' ? 'succeeded' : 
              invoice.status === 'open' ? 'pending' : 'failed',
      customer: invoice.customer as string,
      created_at: new Date(invoice.created * 1000).toISOString(),
      updated_at: new Date(invoice.created * 1000).toISOString(),
      metadata: invoice.metadata || {},
    }));

    // Combiner et trier par date de création
    const allPayments = [...formattedPayments, ...formattedInvoices]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    console.log(`✅ ${allPayments.length} paiements récupérés`);

    return NextResponse.json({
      success: true,
      payments: allPayments,
      count: allPayments.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erreur récupération paiements Stripe:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur récupération paiements Stripe',
      details: error instanceof Error ? error.message : 'Erreur inconnue',
      payments: [],
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
