import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';
import { InvoiceraPricingExpert } from '../../../../lib/stripe/pricing-expert';
import { PaymentExpert } from '../../../../lib/stripe/payment-expert';

/**
 * 💳 Création de Session de Checkout Avancée pour Invoicera
 * Système intelligent de création de sessions avec optimisations
 */
export async function POST(request: NextRequest) {
  try {
    const { priceId, userId, customerEmail, planType } = await request.json();

    console.log('💳 Création session checkout:', { priceId, userId, planType });

    // 1. 🛡️ Validation des données
    if (!priceId || !userId) {
      return NextResponse.json(
        { error: 'priceId et userId requis' },
        { status: 400 }
      );
    }

    // 2. 👤 Récupérer ou créer le client Stripe
    const customerId = await getOrCreateStripeCustomer(userId, customerEmail);

    // 3. 🎯 Optimisation des frais de paiement
    const plan = await getPlanDetails(priceId);
    const paymentOptimization = await PaymentExpert.optimizePaymentFees(
      plan.amount,
      plan.currency,
      'FR' // Pays par défaut pour Invoicera
    );

    // 4. 🎁 Vérifier les promotions disponibles
    const promotions = await checkAvailablePromotions(customerId, priceId);

    // 5. 🛒 Créer la session de checkout optimisée
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: [paymentOptimization.recommendedMethod, 'card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
      
      // 🎯 Optimisations pour Invoicera
      allow_promotion_codes: true,
      automatic_tax: { enabled: true },
      phone_number_collection: { enabled: true },
      billing_address_collection: 'required',
      
      // 📧 Métadonnées pour le suivi
      metadata: {
        user_id: userId,
        plan_type: planType,
        source: 'invoicera_platform',
        created_at: new Date().toISOString()
      },

      // 🎨 Personnalisation pour Invoicera
      custom_fields: [
        {
          key: 'company_name',
          label: {
            type: 'custom',
            custom: 'Nom de l\'entreprise'
          },
          type: 'text',
          optional: false
        },
        {
          key: 'invoice_volume',
          label: {
            type: 'custom',
            custom: 'Volume de factures mensuel estimé'
          },
          type: 'text',
          optional: true
        }
      ],

      // 📋 Informations de facturation
      customer_update: {
        address: 'auto',
        name: 'auto'
      },

      // 🎯 Configuration des taxes
      tax_id_collection: {
        enabled: true
      },

      // 📱 Optimisation mobile
      ui_mode: 'embedded',
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,

      // 🎁 Appliquer les promotions si disponibles
      ...(promotions.discount && {
        discounts: [{
          coupon: promotions.discount.coupon_id
        }]
      }),

      // 🔧 Configuration des méthodes de paiement
      payment_method_options: {
        card: {
          request_three_d_secure: 'automatic'
        },
        sepa_debit: {
          mandate_options: {
            payment_schedule: 'sporadic'
          }
        }
      }
    });

    // 6. 📊 Enregistrer la session pour le suivi
    await supabase
      .from('checkout_sessions')
      .insert({
        session_id: session.id,
        user_id: userId,
        price_id: priceId,
        plan_type: planType,
        status: 'created',
        created_at: new Date().toISOString()
      });

    // 7. 🎯 Déclencher les analytics
    await trackCheckoutCreation(session.id, userId, priceId, planType);

    console.log('✅ Session checkout créée:', session.id);

    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url,
      optimization: paymentOptimization,
      promotions: promotions
    });

  } catch (error) {
    console.error('❌ Erreur création session checkout:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session' },
      { status: 500 }
    );
  }
}

/**
 * 👤 Récupérer ou créer un client Stripe
 */
async function getOrCreateStripeCustomer(userId: string, email?: string): Promise<string> {
  try {
    // 1. Vérifier si le client existe déjà
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id, email')
      .eq('id', userId)
      .single();

    if (profile?.stripe_customer_id) {
      return profile.stripe_customer_id;
    }

    // 2. Créer un nouveau client Stripe
    const customer = await stripe.customers.create({
      email: email || profile?.email,
      metadata: { 
        user_id: userId,
        source: 'invoicera_platform'
      }
    });

    // 3. Sauvegarder l'ID client dans Supabase
    await supabase
      .from('profiles')
      .update({ stripe_customer_id: customer.id })
      .eq('id', userId);

    return customer.id;

  } catch (error) {
    console.error('❌ Erreur création client Stripe:', error);
    throw new Error('Impossible de créer le client Stripe');
  }
}

/**
 * 📋 Récupérer les détails du plan
 */
async function getPlanDetails(priceId: string) {
  try {
    const price = await stripe.prices.retrieve(priceId);
    return {
      amount: price.unit_amount || 0,
      currency: price.currency,
      interval: price.recurring?.interval,
      product_id: price.product
    };
  } catch (error) {
    console.error('❌ Erreur récupération plan:', error);
    throw new Error('Plan non trouvé');
  }
}

/**
 * 🎁 Vérifier les promotions disponibles
 */
async function checkAvailablePromotions(customerId: string, priceId: string) {
  try {
    // 1. Vérifier les promotions personnalisées
    const personalizedOffer = await InvoiceraPricingExpert.createPersonalizedOffer(customerId);
    
    if (personalizedOffer) {
      return {
        discount: {
          coupon_id: personalizedOffer.coupon.id,
          percentage: personalizedOffer.coupon.percent_off,
          duration: personalizedOffer.coupon.duration
        },
        message: `Offre personnalisée: ${personalizedOffer.coupon.percent_off}% de réduction`
      };
    }

    // 2. Vérifier les promotions générales
    const activePromotions = await stripe.promotionCodes.list({
      active: true,
      limit: 10
    });

    const applicablePromotions = activePromotions.data.filter(promo => {
      // Vérifier si la promotion s'applique au plan
      return !promo.restrictions?.minimum_amount || 
             promo.restrictions.minimum_amount <= 1000; // 10€ minimum
    });

    if (applicablePromotions.length > 0) {
      const promotion = applicablePromotions[0];
      return {
        discount: {
          coupon_id: promotion.coupon.id,
          code: promotion.code,
          percentage: promotion.coupon.percent_off
        },
        message: `Code promotionnel disponible: ${promotion.code}`
      };
    }

    return { discount: null, message: null };

  } catch (error) {
    console.error('❌ Erreur vérification promotions:', error);
    return { discount: null, message: null };
  }
}

/**
 * 📊 Suivi de la création de session
 */
async function trackCheckoutCreation(
  sessionId: string, 
  userId: string, 
  priceId: string, 
  planType: string
) {
  try {
    // Enregistrer l'événement pour les analytics
    await supabase
      .from('analytics_events')
      .insert({
        event_type: 'checkout_session_created',
        user_id: userId,
        session_id: sessionId,
        metadata: {
          price_id: priceId,
          plan_type: planType,
          timestamp: new Date().toISOString()
        }
      });

    console.log('📊 Événement analytics enregistré');
  } catch (error) {
    console.error('❌ Erreur suivi analytics:', error);
  }
}

/**
 * 🎯 Configuration des plans Invoicera
 */
export const INVOICERA_CHECKOUT_CONFIG = {
  plans: {
    starter: {
      price_id: 'price_starter_monthly',
      features: ['100 factures/mois', 'Support email', 'Templates basiques'],
      target: 'freelancers_small_business'
    },
    professional: {
      price_id: 'price_professional_monthly',
      features: ['1000 factures/mois', 'Support prioritaire', 'API complète'],
      target: 'agencies_growing_business'
    },
    enterprise: {
      price_id: 'price_enterprise_monthly',
      features: ['Factures illimitées', 'Support dédié', 'Custom branding'],
      target: 'large_enterprises'
    }
  },
  
  optimization: {
    enable_promotion_codes: true,
    enable_automatic_tax: true,
    enable_phone_collection: true,
    enable_billing_address: true,
    enable_tax_id_collection: true
  },
  
  custom_fields: [
    {
      key: 'company_name',
      label: 'Nom de l\'entreprise',
      type: 'text',
      required: true
    },
    {
      key: 'invoice_volume',
      label: 'Volume de factures mensuel',
      type: 'text',
      required: false
    },
    {
      key: 'industry',
      label: 'Secteur d\'activité',
      type: 'text',
      required: false
    }
  ]
};
