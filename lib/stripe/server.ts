import Stripe from 'stripe';

// Évite les multiples instanciations en dev (Next.js hot reload)
// et centralise la configuration Stripe côté serveur
declare global {
  // eslint-disable-next-line no-var
  var _stripeClient: Stripe | undefined;
}

function createStripeInstance(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY manquante. Configurez-la dans votre .env.local');
  }

  return new Stripe(secretKey, {
    // Utiliser l'apiVersion supportée par votre compte/bibliothèque Stripe
    apiVersion: '2024-06-20',
    typescript: true,
  });
}

export const stripe: Stripe = global._stripeClient ?? createStripeInstance();
if (process.env.NODE_ENV !== 'production') {
  global._stripeClient = stripe;
}


