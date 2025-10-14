import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

// Configuration Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

// Configuration Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// WebSocket pour notifier le frontend
const WEBSOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      console.error('❌ Stripe webhook: Missing signature');
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    // Vérifier la signature du webhook
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err) {
      console.error('❌ Stripe webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log('🎯 Stripe webhook received:', event.type);

    // Traiter les événements de paiement
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      
      case 'charge.updated':
        console.log('ℹ️ Charge updated event received (no action needed)');
        break;
      
      case 'charge.succeeded':
        console.log('ℹ️ Charge succeeded event received (handled by payment_intent.succeeded)');
        break;
      
      default:
        console.log(`ℹ️ Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('❌ Stripe webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Gérer le succès d'un paiement
async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  try {
    console.log('✅ Payment succeeded:', paymentIntent.id);

    // Vérifier si le paiement existe déjà
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('id')
      .eq('stripe_payment_intent_id', paymentIntent.id)
      .single();

    if (existingPayment) {
      console.log('ℹ️ Payment already exists in database, skipping insert');
      return;
    }

    // Enregistrer le paiement en base de données
    const { data: payment, error } = await supabase
      .from('payments')
      .insert({
        stripe_payment_intent_id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'succeeded',
        client_secret: paymentIntent.client_secret,
        metadata: paymentIntent.metadata,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error saving payment to database:', error);
      return;
    }

    console.log('✅ Payment saved to database:', payment.id);

    // Notifier le frontend via WebSocket
    await notifyFrontend('payment_success', {
      paymentId: payment.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('❌ Error handling payment success:', error);
  }
}

// Gérer l'échec d'un paiement
async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  try {
    console.log('❌ Payment failed:', paymentIntent.id);

    // Enregistrer l'échec en base de données
    const { data: payment, error } = await supabase
      .from('payments')
      .insert({
        stripe_payment_intent_id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'failed',
        client_secret: paymentIntent.client_secret,
        metadata: paymentIntent.metadata,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Error saving failed payment to database:', error);
      return;
    }

    // Notifier le frontend via WebSocket
    await notifyFrontend('payment_failed', {
      paymentId: payment.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('❌ Error handling payment failure:', error);
  }
}

// Gérer la completion d'une session de checkout
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  try {
    console.log('✅ Checkout session completed:', session.id);

    // Récupérer le PaymentIntent associé
    if (session.payment_intent) {
      const paymentIntent = await stripe.paymentIntents.retrieve(
        session.payment_intent as string
      );
      
      if (paymentIntent.status === 'succeeded') {
        await handlePaymentSuccess(paymentIntent);
      }
    }

  } catch (error) {
    console.error('❌ Error handling checkout completion:', error);
  }
}

// Notifier le frontend via WebSocket
async function notifyFrontend(eventType: string, data: any) {
  try {
    // Pour l'instant, on utilise une approche simple
    // Dans un vrai projet, vous pourriez utiliser Redis ou un service de WebSocket
    console.log(`🔔 WebSocket notification: ${eventType}`, data);
    
    // TODO: Implémenter la notification WebSocket réelle
    // await sendWebSocketMessage(eventType, data);
    
  } catch (error) {
    console.error('❌ Error sending WebSocket notification:', error);
  }
}
