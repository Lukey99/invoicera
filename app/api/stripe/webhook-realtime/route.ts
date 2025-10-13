import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

// Configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Store pour les connexions SSE actives
const sseConnections = new Set<ReadableStreamDefaultController>();

/**
 * 🎯 Webhook Stripe pour les notifications temps réel
 * Sauvegarde les transactions et notifie les clients connectés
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

    console.log(`🎣 Événement Stripe reçu: ${event.type}`);

    // 2. 💾 Sauvegarder la transaction dans Supabase
    let transactionData: any = {
      stripe_event_id: event.id,
      event_type: event.type,
      object_id: (event.data.object as any).id,
      object_type: (event.data.object as any).object,
      metadata: (event.data.object as any).metadata || {},
      created_at: new Date(event.created * 1000).toISOString(),
    };

    // Traiter selon le type d'événement
    switch (event.type) {
      case 'payment_intent.succeeded':
      case 'payment_intent.payment_failed':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        transactionData = {
          ...transactionData,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          customer_id: paymentIntent.customer,
        };
        break;

      case 'invoice.payment_succeeded':
      case 'invoice.payment_failed':
        const invoice = event.data.object as Stripe.Invoice;
        transactionData = {
          ...transactionData,
          amount: invoice.amount_due,
          currency: invoice.currency,
          status: invoice.status,
          customer_id: invoice.customer,
        };
        break;

      case 'customer.created':
      case 'customer.updated':
        const customer = event.data.object as Stripe.Customer;
        transactionData = {
          ...transactionData,
          customer_id: customer.id,
          status: 'active',
        };
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        const subscription = event.data.object as Stripe.Subscription;
        transactionData = {
          ...transactionData,
          customer_id: subscription.customer,
          status: subscription.status,
        };
        break;

      case 'product.created':
      case 'product.updated':
        const product = event.data.object as Stripe.Product;
        transactionData = {
          ...transactionData,
          status: product.active ? 'active' : 'inactive',
        };
        break;

      default:
        console.log(`ℹ️ Événement non géré explicitement: ${event.type}`);
        break;
    }

    // Sauvegarder dans Supabase
    const { error: saveError } = await supabase
      .from('stripe_transactions')
      .upsert(transactionData, {
        onConflict: 'stripe_event_id',
        ignoreDuplicates: false,
      });

    if (saveError) {
      console.error('❌ Erreur sauvegarde transaction Supabase:', saveError);
      return NextResponse.json({ error: 'Erreur sauvegarde transaction' }, { status: 500 });
    }

    // 3. 📡 Notifier les clients connectés via SSE
    const notificationData = {
      type: 'stripe_event',
      event: event.type,
      data: transactionData,
      timestamp: new Date().toISOString(),
    };

    // Envoyer à tous les clients connectés
    sseConnections.forEach(controller => {
      try {
        const message = `data: ${JSON.stringify(notificationData)}\n\n`;
        controller.enqueue(new TextEncoder().encode(message));
      } catch (error) {
        console.error('Erreur envoi SSE:', error);
        sseConnections.delete(controller);
      }
    });

    console.log(`✅ Transaction ${event.id} (${event.type}) sauvegardée et notifiée.`);
    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('❌ Erreur traitement webhook Stripe:', error);
    return NextResponse.json(
      { error: 'Erreur traitement webhook' },
      { status: 500 }
    );
  }
}

/**
 * 🎯 Endpoint pour enregistrer les connexions SSE
 */
export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      // Ajouter cette connexion à la liste
      sseConnections.add(controller);

      // Envoyer un message de bienvenue
      const welcomeMessage = {
        type: 'connection_established',
        message: 'Connexion SSE établie',
        timestamp: new Date().toISOString(),
      };
      
      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(welcomeMessage)}\n\n`));

      // Nettoyage lors de la fermeture
      const cleanup = () => {
        sseConnections.delete(controller);
        controller.close();
      };

      request.signal.addEventListener('abort', cleanup);
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    },
  });
}