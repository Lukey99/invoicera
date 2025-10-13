import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

// Configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * 🎯 Webhook Stripe Simple pour Invoicera
 * Sauvegarde les transactions Stripe dans la base de données
 */
export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    console.error('❌ Signature Stripe manquante');
    return NextResponse.json({ error: 'Signature manquante' }, { status: 400 });
  }

  try {
    // 1. 🔐 Vérifier la signature du webhook
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    console.log(`🎯 Événement Stripe reçu: ${event.type}`);

    // 2. 🎯 Traiter l'événement selon son type
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`ℹ️ Événement non traité: ${event.type}`);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('❌ Erreur webhook Stripe:', error);
    return NextResponse.json(
      { error: 'Erreur traitement webhook' },
      { status: 400 }
    );
  }
}

/**
 * 💳 Paiement réussi
 */
async function handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('✅ Paiement réussi:', paymentIntent.id);

  try {
    await supabase
      .from('stripe_transactions')
      .insert({
        stripe_transaction_id: paymentIntent.id,
        stripe_customer_id: paymentIntent.customer as string,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'succeeded',
        description: paymentIntent.description || 'Paiement réussi',
        payment_method: paymentIntent.payment_method_types[0],
        created_at: new Date(paymentIntent.created * 1000).toISOString()
      });

    console.log('✅ Transaction sauvegardée:', paymentIntent.id);
  } catch (error) {
    console.error('❌ Erreur sauvegarde paiement réussi:', error);
  }
}

/**
 * ❌ Paiement échoué
 */
async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('❌ Paiement échoué:', paymentIntent.id);

  try {
    await supabase
      .from('stripe_transactions')
      .insert({
        stripe_transaction_id: paymentIntent.id,
        stripe_customer_id: paymentIntent.customer as string,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'failed',
        description: paymentIntent.last_payment_error?.message || 'Paiement échoué',
        payment_method: paymentIntent.payment_method_types[0],
        created_at: new Date(paymentIntent.created * 1000).toISOString()
      });

    console.log('✅ Transaction échouée sauvegardée:', paymentIntent.id);
  } catch (error) {
    console.error('❌ Erreur sauvegarde paiement échoué:', error);
  }
}

/**
 * 🧾 Facture payée avec succès
 */
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('✅ Facture payée:', invoice.id);

  try {
    await supabase
      .from('stripe_transactions')
      .insert({
        stripe_transaction_id: `invoice_${invoice.id}`,
        stripe_customer_id: invoice.customer as string,
        amount: invoice.amount_paid,
        currency: invoice.currency,
        status: 'succeeded',
        description: `Facture ${invoice.number || invoice.id} payée`,
        payment_method: 'invoice',
        created_at: new Date(invoice.created * 1000).toISOString()
      });

    console.log('✅ Facture sauvegardée:', invoice.id);
  } catch (error) {
    console.error('❌ Erreur sauvegarde facture:', error);
  }
}

/**
 * ❌ Facture en échec de paiement
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log('❌ Facture en échec:', invoice.id);

  try {
    await supabase
      .from('stripe_transactions')
      .insert({
        stripe_transaction_id: `invoice_${invoice.id}`,
        stripe_customer_id: invoice.customer as string,
        amount: invoice.amount_due,
        currency: invoice.currency,
        status: 'failed',
        description: `Facture ${invoice.number || invoice.id} en échec`,
        payment_method: 'invoice',
        created_at: new Date(invoice.created * 1000).toISOString()
      });

    console.log('✅ Facture échouée sauvegardée:', invoice.id);
  } catch (error) {
    console.error('❌ Erreur sauvegarde facture échouée:', error);
  }
}
