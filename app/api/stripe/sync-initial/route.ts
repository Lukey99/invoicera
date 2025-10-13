import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';
import { InvoiceraAnalyticsExpert } from '../../../../lib/stripe/analytics-expert';

/**
 * 🔄 Synchronisation Initiale Avancée pour Invoicera
 * Synchronisation intelligente des données Stripe avec Supabase
 */
export async function POST(request: NextRequest) {
  try {
    const { userId, forceSync = false } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'userId requis' },
        { status: 400 }
      );
    }

    console.log('🔄 Début synchronisation initiale pour:', userId);

    // 1. 🛡️ Vérifier si la synchronisation est nécessaire
    if (!forceSync) {
      const lastSync = await getLastSyncDate(userId);
      const hoursSinceLastSync = (Date.now() - lastSync.getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastSync < 24) {
        return NextResponse.json({
          success: true,
          message: 'Synchronisation récente, pas de mise à jour nécessaire',
          last_sync: lastSync.toISOString()
        });
      }
    }

    // 2. 👤 Récupérer le profil utilisateur
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id, email')
      .eq('id', userId)
      .single();

    if (!profile?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'Client Stripe non trouvé' },
        { status: 404 }
      );
    }

    // 3. 🔄 Synchronisation en parallèle
    const [invoicesResult, subscriptionsResult, customersResult, paymentsResult] = await Promise.all([
      syncInvoices(profile.stripe_customer_id, userId),
      syncSubscriptions(profile.stripe_customer_id, userId),
      syncCustomerData(profile.stripe_customer_id, userId),
      syncPayments(profile.stripe_customer_id, userId)
    ]);

    // 4. 📊 Calculer les métriques de synchronisation
    const syncMetrics = {
      invoices: {
        total: invoicesResult.total,
        new: invoicesResult.new,
        updated: invoicesResult.updated,
        errors: invoicesResult.errors
      },
      subscriptions: {
        total: subscriptionsResult.total,
        new: subscriptionsResult.new,
        updated: subscriptionsResult.updated,
        errors: subscriptionsResult.errors
      },
      customers: {
        total: customersResult.total,
        updated: customersResult.updated,
        errors: customersResult.errors
      },
      payments: {
        total: paymentsResult.total,
        new: paymentsResult.new,
        updated: paymentsResult.updated,
        errors: paymentsResult.errors
      }
    };

    // 5. 🎯 Déclencher les analytics post-sync
    await triggerPostSyncAnalytics(userId, syncMetrics);

    // 6. 📝 Enregistrer la synchronisation
    await recordSyncEvent(userId, syncMetrics);

    console.log('✅ Synchronisation terminée:', syncMetrics);

    return NextResponse.json({
      success: true,
      message: 'Synchronisation terminée avec succès',
      metrics: syncMetrics,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erreur synchronisation:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la synchronisation' },
      { status: 500 }
    );
  }
}

/**
 * 🧾 Synchronisation des factures
 */
async function syncInvoices(customerId: string, userId: string) {
  try {
    console.log('🧾 Synchronisation des factures...');
    
    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit: 100
    });

    let newCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    for (const invoice of invoices.data) {
      try {
        const { error } = await supabase
          .from('stripe_invoices')
          .upsert({
            stripe_invoice_id: invoice.id,
            user_id: userId,
            customer_id: invoice.customer as string,
            amount_paid: invoice.amount_paid,
            amount_due: invoice.amount_due,
            currency: invoice.currency,
            status: invoice.status,
            invoice_pdf: invoice.invoice_pdf,
            hosted_invoice_url: invoice.hosted_invoice_url,
            created_at: new Date(invoice.created * 1000).toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) {
          console.error('❌ Erreur facture:', invoice.id, error);
          errorCount++;
        } else {
          // Vérifier si c'est nouveau ou mis à jour
          const { data: existing } = await supabase
            .from('stripe_invoices')
            .select('id')
            .eq('stripe_invoice_id', invoice.id)
            .single();

          if (existing) {
            updatedCount++;
          } else {
            newCount++;
          }
        }
      } catch (error) {
        console.error('❌ Erreur traitement facture:', invoice.id, error);
        errorCount++;
      }
    }

    return {
      total: invoices.data.length,
      new: newCount,
      updated: updatedCount,
      errors: errorCount
    };

  } catch (error) {
    console.error('❌ Erreur sync factures:', error);
    return { total: 0, new: 0, updated: 0, errors: 1 };
  }
}

/**
 * 🎯 Synchronisation des abonnements
 */
async function syncSubscriptions(customerId: string, userId: string) {
  try {
    console.log('🎯 Synchronisation des abonnements...');
    
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      limit: 100
    });

    let newCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    for (const subscription of subscriptions.data) {
      try {
        const { error } = await supabase
          .from('subscriptions')
          .upsert({
            stripe_subscription_id: subscription.id,
            user_id: userId,
            customer_id: subscription.customer as string,
            status: subscription.status,
            price_id: subscription.items.data[0].price.id,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
            created_at: new Date(subscription.created * 1000).toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) {
          console.error('❌ Erreur abonnement:', subscription.id, error);
          errorCount++;
        } else {
          // Vérifier si c'est nouveau ou mis à jour
          const { data: existing } = await supabase
            .from('subscriptions')
            .select('id')
            .eq('stripe_subscription_id', subscription.id)
            .single();

          if (existing) {
            updatedCount++;
          } else {
            newCount++;
          }
        }
      } catch (error) {
        console.error('❌ Erreur traitement abonnement:', subscription.id, error);
        errorCount++;
      }
    }

    return {
      total: subscriptions.data.length,
      new: newCount,
      updated: updatedCount,
      errors: errorCount
    };

  } catch (error) {
    console.error('❌ Erreur sync abonnements:', error);
    return { total: 0, new: 0, updated: 0, errors: 1 };
  }
}

/**
 * 👤 Synchronisation des données client
 */
async function syncCustomerData(customerId: string, userId: string) {
  try {
    console.log('👤 Synchronisation des données client...');
    
    const customer = await stripe.customers.retrieve(customerId);
    
    if (customer.deleted) {
      console.log('⚠️ Client supprimé:', customerId);
      return { total: 0, updated: 0, errors: 0 };
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        email: customer.email,
        stripe_customer_id: customer.id,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) {
      console.error('❌ Erreur mise à jour client:', error);
      return { total: 1, updated: 0, errors: 1 };
    }

    return { total: 1, updated: 1, errors: 0 };

  } catch (error) {
    console.error('❌ Erreur sync client:', error);
    return { total: 0, updated: 0, errors: 1 };
  }
}

/**
 * 💳 Synchronisation des paiements
 */
async function syncPayments(customerId: string, userId: string) {
  try {
    console.log('💳 Synchronisation des paiements...');
    
    const paymentIntents = await stripe.paymentIntents.list({
      customer: customerId,
      limit: 100
    });

    let newCount = 0;
    let updatedCount = 0;
    let errorCount = 0;

    for (const payment of paymentIntents.data) {
      try {
        const { error } = await supabase
          .from('stripe_payments')
          .upsert({
            stripe_payment_intent_id: payment.id,
            user_id: userId,
            customer_id: payment.customer as string,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            created_at: new Date(payment.created * 1000).toISOString(),
            updated_at: new Date().toISOString()
          });

        if (error) {
          console.error('❌ Erreur paiement:', payment.id, error);
          errorCount++;
        } else {
          // Vérifier si c'est nouveau ou mis à jour
          const { data: existing } = await supabase
            .from('stripe_payments')
            .select('id')
            .eq('stripe_payment_intent_id', payment.id)
            .single();

          if (existing) {
            updatedCount++;
          } else {
            newCount++;
          }
        }
      } catch (error) {
        console.error('❌ Erreur traitement paiement:', payment.id, error);
        errorCount++;
      }
    }

    return {
      total: paymentIntents.data.length,
      new: newCount,
      updated: updatedCount,
      errors: errorCount
    };

  } catch (error) {
    console.error('❌ Erreur sync paiements:', error);
    return { total: 0, new: 0, updated: 0, errors: 1 };
  }
}

/**
 * 📊 Déclencher les analytics post-sync
 */
async function triggerPostSyncAnalytics(userId: string, metrics: any) {
  try {
    console.log('📊 Déclenchement analytics post-sync...');
    
    // Calculer les métriques business
    const businessMetrics = await InvoiceraAnalyticsExpert.getInvoiceraMetrics('30d');
    
    // Enregistrer les métriques
    await supabase
      .from('sync_analytics')
      .insert({
        user_id: userId,
        sync_metrics: metrics,
        business_metrics: businessMetrics,
        created_at: new Date().toISOString()
      });

    console.log('✅ Analytics post-sync enregistrées');

  } catch (error) {
    console.error('❌ Erreur analytics post-sync:', error);
  }
}

/**
 * 📝 Enregistrer l'événement de synchronisation
 */
async function recordSyncEvent(userId: string, metrics: any) {
  try {
    await supabase
      .from('sync_events')
      .insert({
        user_id: userId,
        event_type: 'initial_sync',
        metrics: metrics,
        status: 'completed',
        created_at: new Date().toISOString()
      });

    console.log('📝 Événement de sync enregistré');

  } catch (error) {
    console.error('❌ Erreur enregistrement sync:', error);
  }
}

/**
 * 🕐 Récupérer la date de dernière synchronisation
 */
async function getLastSyncDate(userId: string): Promise<Date> {
  try {
    const { data } = await supabase
      .from('sync_events')
      .select('created_at')
      .eq('user_id', userId)
      .eq('event_type', 'initial_sync')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (data?.created_at) {
      return new Date(data.created_at);
    }

    // Si pas de sync précédente, retourner une date très ancienne
    return new Date('2020-01-01');

  } catch (error) {
    console.error('❌ Erreur récupération dernière sync:', error);
    return new Date('2020-01-01');
  }
}

/**
 * 🎯 Configuration de synchronisation pour Invoicera
 */
export const INVOICERA_SYNC_CONFIG = {
  limits: {
    invoices: 100,
    subscriptions: 100,
    payments: 100,
    customers: 1
  },
  
  intervals: {
    initial_sync: 24, // heures
    incremental_sync: 1, // heure
    full_sync: 168 // heures (1 semaine)
  },
  
  retry: {
    max_attempts: 3,
    base_delay: 1000,
    max_delay: 30000
  },
  
  analytics: {
    enabled: true,
    track_metrics: true,
    business_insights: true
  }
};
