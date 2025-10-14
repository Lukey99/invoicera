import { NextRequest } from 'next/server';
import { subscribe } from '../../../../app/(app)/lib/realtime/event-bus';
import { stripe } from '../../../../lib/stripe/server';
import { createClient } from '@supabase/supabase-js';

// Configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * 🎯 Server-Sent Events pour les paiements Stripe
 * Fournit des mises à jour en temps réel des paiements
 */
export async function GET(request: NextRequest) {
  // Vérifier que la requête est pour SSE
  const acceptHeader = request.headers.get('accept');
  if (!acceptHeader?.includes('text/event-stream')) {
    return new Response('Bad Request', { status: 400 });
  }

  // Créer un ReadableStream pour SSE
  const stream = new ReadableStream({
    start(controller) {
      let isClosed = false;
      let pingInterval: NodeJS.Timeout | null = null;
      let updateInterval: NodeJS.Timeout | null = null;
      let unsubscribeBus: (() => void) | null = null;

      // Fonction pour envoyer des données
      const sendData = (data: any) => {
        if (isClosed) return;
        try {
          const message = `data: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(new TextEncoder().encode(message));
        } catch (error) {
          console.error('Erreur envoi données SSE:', error);
        }
      };

      // Fonction pour envoyer un événement
      const sendEvent = (event: string, data: any) => {
        if (isClosed) return;
        try {
          const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(new TextEncoder().encode(message));
        } catch (error) {
          console.error('Erreur envoi événement SSE:', error);
        }
      };

      // Fonction pour récupérer les paiements récents
      const fetchRecentPayments = async () => {
        if (isClosed) return null;
        
        try {
          // Récupérer les paiements depuis Stripe
          const payments = await stripe.paymentIntents.list({
            limit: 10,
            created: {
              gte: Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000), // 24h
            },
          });

          // Récupérer les factures depuis Stripe
          const invoices = await stripe.invoices.list({
            limit: 10,
            created: {
              gte: Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000), // 24h
            },
          });

          // Récupérer les clients depuis Stripe
          const customers = await stripe.customers.list({
            limit: 10,
            created: {
              gte: Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000), // 24h
            },
          });

          // Récupérer les abonnements depuis Stripe
          const subscriptions = await stripe.subscriptions.list({
            limit: 10,
            created: {
              gte: Math.floor((Date.now() - 24 * 60 * 60 * 1000) / 1000), // 24h
            },
          });

          // Récupérer les produits depuis Stripe
          const products = await stripe.products.list({
            limit: 10,
            active: true,
          });

          // Récupérer les transactions sauvegardées depuis Supabase
          const { data: transactions, error } = await supabase
            .from('stripe_transactions')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);

          if (error) {
            console.error('Erreur récupération transactions Supabase:', error);
          }

          // Formater les données
          const formattedPayments = payments.data.map(payment => ({
            id: payment.id,
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
            customer: payment.customer,
            created_at: new Date(payment.created * 1000).toISOString(),
            updated_at: new Date(payment.created * 1000).toISOString(),
            metadata: payment.metadata,
          }));

          const formattedInvoices = invoices.data.map(invoice => ({
            id: invoice.id,
            amount: invoice.amount_due,
            currency: invoice.currency,
            status: invoice.status,
            customer: invoice.customer,
            created_at: new Date(invoice.created * 1000).toISOString(),
            updated_at: new Date(invoice.created * 1000).toISOString(),
            metadata: invoice.metadata,
          }));

          const formattedCustomers = customers.data.map(customer => ({
            id: customer.id,
            name: customer.name,
            email: customer.email,
            created_at: new Date(customer.created * 1000).toISOString(),
            metadata: customer.metadata,
          }));

          const formattedSubscriptions = subscriptions.data.map(subscription => ({
            id: subscription.id,
            status: subscription.status,
            customer: subscription.customer,
            created_at: new Date(subscription.created * 1000).toISOString(),
            metadata: subscription.metadata,
          }));

          const formattedProducts = products.data.map(product => ({
            id: product.id,
            name: product.name,
            active: product.active,
            created_at: new Date(product.created * 1000).toISOString(),
            metadata: product.metadata,
          }));

          return {
            payments: formattedPayments,
            invoices: formattedInvoices,
            customers: formattedCustomers,
            subscriptions: formattedSubscriptions,
            products: formattedProducts,
            transactions: transactions || [],
            timestamp: new Date().toISOString(),
          };
        } catch (error) {
          console.error('Erreur récupération données Stripe:', error);
          return null;
        }
      };

      // Envoyer les données initiales
      fetchRecentPayments().then(data => {
        if (data && !isClosed) {
          sendEvent('initial_data', data);
        }
      }).catch(error => {
        console.error('Erreur données initiales SSE:', error);
        if (!isClosed) {
          sendEvent('error', { message: 'Erreur chargement données initiales' });
        }
      });

      // Envoyer un ping toutes les 30 secondes pour maintenir la connexion
      pingInterval = setInterval(() => {
        if (!isClosed) {
          sendEvent('ping', { timestamp: new Date().toISOString() });
        }
      }, 30000);

      // Envoyer les données mises à jour toutes les 10 secondes (fallback)
      updateInterval = setInterval(async () => {
        if (isClosed) return;
        
        try {
          const data = await fetchRecentPayments();
          if (data && !isClosed) {
            sendEvent('payment_update', data);
          }
        } catch (error) {
          console.error('Erreur mise à jour SSE:', error);
          if (!isClosed) {
            sendEvent('error', { message: 'Erreur mise à jour données' });
          }
        }
      }, 10000);

      // S'abonner au bus: pousser immédiatement une mise à jour quand webhook traite un paiement
      unsubscribeBus = subscribe(async (event) => {
        if (isClosed) return;
        if (event === 'stripe:payment_update') {
          const data = await fetchRecentPayments();
          if (data && !isClosed) {
            sendEvent('payment_update', data);
          }
        }
      });

      // Nettoyage lors de la fermeture de la connexion
      const cleanup = () => {
        if (isClosed) return;
        isClosed = true;
        
        if (pingInterval) {
          clearInterval(pingInterval);
          pingInterval = null;
        }
        if (updateInterval) {
          clearInterval(updateInterval);
          updateInterval = null;
        }
        if (unsubscribeBus) {
          try { unsubscribeBus(); } catch {}
          unsubscribeBus = null;
        }
        
        try {
          controller.close();
        } catch (error) {
          console.error('Erreur fermeture SSE:', error);
        }
      };

      // Écouter la fermeture de la connexion
      request.signal.addEventListener('abort', cleanup);
      
      // Nettoyage automatique après 5 minutes d'inactivité
      const timeoutId = setTimeout(() => {
        console.log('SSE: Timeout de 5 minutes atteint, fermeture de la connexion');
        cleanup();
      }, 5 * 60 * 1000);
      
      // Nettoyer le timeout si la connexion se ferme avant
      request.signal.addEventListener('abort', () => {
        clearTimeout(timeoutId);
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    },
  });
}