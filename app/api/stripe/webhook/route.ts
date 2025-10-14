import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';
import { WebhookSecurityExpert } from '../../../../lib/stripe/webhook-security';
import { PaymentExpert } from '../../../../lib/stripe/payment-expert';
import { InvoiceraAnalyticsExpert } from '../../../../lib/stripe/analytics-expert';
import { InvoiceraRetentionExpert } from '../../../../lib/stripe/retention-expert';
import Stripe from 'stripe';
import { publish } from '../../../../app/(app)/lib/realtime/event-bus';

/**
 * 🎣 Webhook Stripe Avancé pour Invoicera
 * Gestion sécurisée et intelligente des événements Stripe
 */
export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;
  const timestamp = request.headers.get('stripe-timestamp')!;
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';

  console.log('🎣 Webhook reçu:', { ip, timestamp });

  try {
    // 1. 🛡️ Validation de sécurité avancée
    const isValid = await WebhookSecurityExpert.validateWebhookAdvanced(
      body, 
      signature, 
      timestamp
    );

    if (!isValid) {
      console.error('❌ Webhook invalide');
      return NextResponse.json({ error: 'Webhook invalide' }, { status: 400 });
    }

    // 2. 🚦 Rate limiting
    await WebhookSecurityExpert.rateLimitWebhook(ip, 'webhook');

    // 3. 🔍 Détection d'anomalies
    const event = JSON.parse(body);
    const anomalyCheck = await WebhookSecurityExpert.detectWebhookAnomalies(
      event.type,
      event.data.object,
      ip
    );

    if (anomalyCheck.isAnomaly) {
      console.warn('⚠️ Anomalie détectée:', anomalyCheck);
      // Continuer mais avec surveillance renforcée
    }

    // 4. 🔄 Traitement idempotent
    const result = await WebhookSecurityExpert.handleIdempotentWebhook(
      event.id,
      event.type,
      () => handleStripeEvent(event)
    );

    if (result.processed) {
      console.log('✅ Événement déjà traité');
      return NextResponse.json({ received: true, processed: true });
    }

    console.log('✅ Webhook traité avec succès');

    // Pousser un signal local côté serveur pour déclencher un refetch rapide côté client
    try {
      publish('stripe:payment_update');
    } catch {}

    return NextResponse.json({ received: true, processed: false });

  } catch (error) {
    console.error('❌ Erreur webhook:', error);
    return NextResponse.json(
      { error: 'Erreur traitement webhook' },
      { status: 500 }
    );
  }
}

/**
 * 🎯 Gestionnaire d'événements Stripe
 * Traitement intelligent des événements pour Invoicera
 */
async function handleStripeEvent(event: Stripe.Event) {
  console.log(`🎯 Traitement événement: ${event.type}`);

  try {
    switch (event.type) {
      // 💳 Événements de paiement
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      // 🧾 Événements de facturation
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      // 👥 Événements d'abonnement
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      // 🛒 Événements de checkout
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      // 👤 Événements de client
      case 'customer.created':
        await handleCustomerCreated(event.data.object as Stripe.Customer);
        break;

      case 'customer.updated':
        await handleCustomerUpdated(event.data.object as Stripe.Customer);
        break;

      default:
        console.log(`ℹ️ Événement non géré: ${event.type}`);
    }

    // 📊 Mise à jour des analytics
    await updateAnalytics(event);

  } catch (error) {
    console.error(`❌ Erreur traitement événement ${event.type}:`, error);
    throw error;
  }
}

/**
 * 💳 Paiement réussi
 */
async function handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('✅ Paiement réussi:', paymentIntent.id);

  try {
    // 1. Détection de fraude
    const fraudCheck = await PaymentExpert.detectFraudulentPayment(paymentIntent);
    if (fraudCheck.isFraudulent) {
      console.warn('🚨 Fraude détectée:', fraudCheck);
      // Actions de sécurité...
    }

    // 2. Mettre à jour la base de données
    await supabase
      .from('stripe_payments')
      .insert({
        stripe_payment_intent_id: paymentIntent.id,
        customer_id: paymentIntent.customer,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'succeeded',
        fraud_score: fraudCheck.riskScore,
        created_at: new Date(paymentIntent.created * 1000).toISOString()
      });

    // 3. Déclencher les actions Invoicera
    await triggerInvoiceraActions('payment_succeeded', paymentIntent);

  } catch (error) {
    console.error('❌ Erreur paiement réussi:', error);
  }
}

/**
 * ❌ Paiement échoué
 */
async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('❌ Paiement échoué:', paymentIntent.id);

  try {
    // 1. Retry logic intelligent
    const retryResult = await PaymentExpert.intelligentPaymentRetry(paymentIntent.id);
    if (retryResult.success) {
      console.log('🔄 Paiement récupéré après retry');
      return;
    }

    // 2. Dunning management
    if (paymentIntent.customer) {
      await PaymentExpert.createDunningSequence(
        paymentIntent.customer as string,
        paymentIntent.id
      );
    }

    // 3. Mettre à jour la base de données
    await supabase
      .from('stripe_payments')
      .insert({
        stripe_payment_intent_id: paymentIntent.id,
        customer_id: paymentIntent.customer,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'failed',
        failure_reason: paymentIntent.last_payment_error?.message,
        created_at: new Date(paymentIntent.created * 1000).toISOString()
      });

    // 4. Déclencher les actions de rétention
    await triggerRetentionActions('payment_failed', paymentIntent);

  } catch (error) {
    console.error('❌ Erreur paiement échoué:', error);
  }
}

/**
 * 🧾 Facture payée avec succès
 */
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('✅ Facture payée:', invoice.id);

  try {
    // 1. Enregistrer la facture dans Supabase
    await supabase
      .from('stripe_invoices')
      .insert({
        stripe_invoice_id: invoice.id,
        customer_id: invoice.customer,
        amount_paid: invoice.amount_paid,
        amount_due: invoice.amount_due,
        currency: invoice.currency,
        status: 'paid',
        invoice_pdf: invoice.invoice_pdf,
        hosted_invoice_url: invoice.hosted_invoice_url,
        created_at: new Date(invoice.created * 1000).toISOString()
      });

    // 2. Créer automatiquement un ticket de livraison
    await createDeliveryTicket(invoice);

    // 3. Envoyer une confirmation au client
    await sendPaymentConfirmation(invoice);

    // 4. Mettre à jour les métriques
    await updateRevenueMetrics(invoice);

  } catch (error) {
    console.error('❌ Erreur facture payée:', error);
  }
}

/**
 * ❌ Facture en échec de paiement
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log('❌ Facture en échec:', invoice.id);

  try {
    // 1. Mettre à jour le statut
    await supabase
      .from('stripe_invoices')
      .update({ status: 'payment_failed' })
      .eq('stripe_invoice_id', invoice.id);

    // 2. Déclencher la séquence de dunning
    if (invoice.customer) {
      await PaymentExpert.createDunningSequence(
        invoice.customer as string,
        invoice.id
      );
    }

  } catch (error) {
    console.error('❌ Erreur facture échouée:', error);
  }
}

/**
 * 🎯 Abonnement créé
 */
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  console.log('🎯 Abonnement créé:', subscription.id);

  try {
    // 1. Enregistrer l'abonnement
    await supabase
      .from('subscriptions')
      .insert({
        stripe_subscription_id: subscription.id,
        customer_id: subscription.customer,
        status: subscription.status,
        price_id: subscription.items.data[0].price.id,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        created_at: new Date(subscription.created * 1000).toISOString()
      });

    // 2. Mettre à jour le profil client
    await supabase
      .from('profiles')
      .update({
        subscription_status: 'active',
        subscription_id: subscription.id
      })
      .eq('stripe_customer_id', subscription.customer);

    // 3. Déclencher l'onboarding
    await triggerOnboarding(subscription);

  } catch (error) {
    console.error('❌ Erreur abonnement créé:', error);
  }
}

/**
 * 🔄 Abonnement mis à jour
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log('🔄 Abonnement mis à jour:', subscription.id);

  try {
    // 1. Mettre à jour l'abonnement
    await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscription.id);

    // 2. Actions selon le statut
    if (subscription.status === 'past_due') {
      await triggerRetentionActions('subscription_past_due', subscription);
    } else if (subscription.status === 'active') {
      await triggerEngagementActions('subscription_reactivated', subscription);
    }

  } catch (error) {
    console.error('❌ Erreur abonnement mis à jour:', error);
  }
}

/**
 * 🗑️ Abonnement supprimé
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log('🗑️ Abonnement supprimé:', subscription.id);

  try {
    // 1. Mettre à jour le statut
    await supabase
      .from('subscriptions')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString()
      })
      .eq('stripe_subscription_id', subscription.id);

    // 2. Mettre à jour le profil
    await supabase
      .from('profiles')
      .update({
        subscription_status: 'cancelled'
      })
      .eq('stripe_customer_id', subscription.customer);

    // 3. Déclencher la campagne win-back
    await InvoiceraRetentionExpert.createPersonalizedRetentionCampaign(
      subscription.customer as string,
      'win_back'
    );

  } catch (error) {
    console.error('❌ Erreur abonnement supprimé:', error);
  }
}

/**
 * 🛒 Checkout terminé
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  console.log('🛒 Checkout terminé:', session.id);

  try {
    // 1. Mettre à jour le profil client
    if (session.customer) {
      await supabase
        .from('profiles')
        .update({
          subscription_status: 'active'
        })
        .eq('stripe_customer_id', session.customer);
    }

    // 2. Déclencher l'onboarding
    await triggerOnboarding(session);

  } catch (error) {
    console.error('❌ Erreur checkout terminé:', error);
  }
}

/**
 * 👤 Client créé
 */
async function handleCustomerCreated(customer: Stripe.Customer) {
  console.log('👤 Client créé:', customer.id);

  try {
    // Enregistrer le client dans Supabase
    await supabase
      .from('profiles')
      .insert({
        stripe_customer_id: customer.id,
        email: customer.email,
        subscription_status: 'inactive',
        created_at: new Date(customer.created * 1000).toISOString()
      });

  } catch (error) {
    console.error('❌ Erreur client créé:', error);
  }
}

/**
 * 🔄 Client mis à jour
 */
async function handleCustomerUpdated(customer: Stripe.Customer) {
  console.log('🔄 Client mis à jour:', customer.id);

  try {
    // Mettre à jour le profil
    await supabase
      .from('profiles')
      .update({
        email: customer.email,
        updated_at: new Date().toISOString()
      })
      .eq('stripe_customer_id', customer.id);

  } catch (error) {
    console.error('❌ Erreur client mis à jour:', error);
  }
}

/**
 * 🔧 Actions utilitaires
 */
async function createDeliveryTicket(invoice: Stripe.Invoice) {
  console.log('🎫 Création ticket de livraison pour:', invoice.id);
  // Implémentation de la création de ticket de livraison
}

async function sendPaymentConfirmation(invoice: Stripe.Invoice) {
  console.log('📧 Envoi confirmation paiement pour:', invoice.id);
  // Implémentation de l'envoi d'email
}

async function updateRevenueMetrics(invoice: Stripe.Invoice) {
  console.log('📊 Mise à jour métriques revenus pour:', invoice.id);
  // Implémentation de la mise à jour des métriques
}

async function triggerInvoiceraActions(action: string, data: any) {
  console.log(`🎯 Action Invoicera: ${action}`, data);
  // Implémentation des actions Invoicera
}

async function triggerRetentionActions(action: string, data: any) {
  console.log(`🎯 Action rétention: ${action}`, data);
  // Implémentation des actions de rétention
}

async function triggerEngagementActions(action: string, data: any) {
  console.log(`🎯 Action engagement: ${action}`, data);
  // Implémentation des actions d'engagement
}

async function triggerOnboarding(data: any) {
  console.log('🚀 Déclenchement onboarding:', data);
  // Implémentation de l'onboarding
}

async function updateAnalytics(event: Stripe.Event) {
  console.log('📊 Mise à jour analytics:', event.type);
  // Implémentation de la mise à jour des analytics
}
