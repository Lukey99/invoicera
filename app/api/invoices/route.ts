import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const stripe = new Stripe(stripeSecretKey);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mock = searchParams.get('mock') === '1' || searchParams.get('mock') === 'true';
    const limit = Math.min(Number(searchParams.get('limit') || 100), 200);
    const statusFilter = searchParams.get('status'); // e.g. 'paid'
    const from = searchParams.get('from'); // ISO date
    const to = searchParams.get('to'); // ISO date

    if (mock) {
      const now = new Date();
      const count = 300; // grand volume
      const mockInvoices = Array.from({ length: count }).map((_, i) => {
        // Répartir les factures sur le mois actuel (octobre 2025)
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        // Répartir sur les 31 jours du mois
        const dayInMonth = (i % daysInMonth) + 1;
        const created = new Date(currentYear, currentMonth, dayInMonth);
        
        const isPaid = i % 3 === 0;
        return {
          id: `${i + 1}`,
          number: `INV-2025-${(i + 1).toString().padStart(4, '0')}`,
          status: isPaid ? 'paid' : 'open',
          customer: `Client ${((i % 50) + 1).toString().padStart(2, '0')}`,
          total: 5000 * ((i % 40) + 1),
          currency: 'eur',
          created_at: created.toISOString(),
          paid_at: isPaid ? new Date(created.getTime() + 24 * 3600_000).toISOString() : null,
          delivery_id: isPaid && i % 5 === 0 ? `del_${i + 1}` : null,
          stripe_invoice_id: `in_mock_${i + 1}`,
          created_by: 'mock',
          updated_at: created.toISOString(),
        };
      });
      return NextResponse.json({ success: true, invoices: mockInvoices });
    }

    // 1. Construire la requête DB avec filtres/pagination
    let query = supabase
      .from('invoices')
      .select('id, number, status, customer, total, currency, created_at, paid_at, delivery_id, stripe_invoice_id, created_by, updated_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (statusFilter) query = query.eq('status', statusFilter);
    if (from) query = query.gte('created_at', from);
    if (to) query = query.lte('created_at', to);

    const { data: existingInvoices, error: fetchError } = await query;

    if (fetchError) throw fetchError;

    // 2. Si pas de factures, synchroniser avec Stripe
    if (!existingInvoices || existingInvoices.length === 0) {
      console.log('🔄 Aucune facture en BDD, synchronisation avec Stripe...');
      
      try {
        // Récupérer les paiements Stripe
        const payments = await stripe.paymentIntents.list({
          limit: 100,
          expand: ['data.charges.data.balance_transaction']
        });

        // Transformer en factures
        const invoices = payments.data
          .filter(payment => payment.status === 'succeeded')
          .map((payment, index) => {
            const createdDate = new Date(payment.created * 1000);
            const paidDate = payment.status === 'succeeded' ? createdDate : null;

            return {
              number: `INV-STRIPE-${payment.id.slice(-8).toUpperCase()}`,
              status: payment.status === 'succeeded' ? 'paid' : 'open',
              customer: payment.receipt_email || `Client Stripe ${index + 1}`,
              total: payment.amount,
              currency: payment.currency,
              created_at: createdDate.toISOString(),
              paid_at: paidDate?.toISOString() || null,
              delivery_id: null,
              stripe_invoice_id: payment.id,
              stripe_payment_intent_id: payment.id,
              created_by: null,
              updated_at: createdDate.toISOString(),
            };
          });

        // Sauvegarder dans Supabase (idempotent)
        if (invoices.length > 0) {
          const { error: insertError } = await supabase
            .from('invoices')
            .upsert(invoices, {
              onConflict: 'stripe_payment_intent_id',
              ignoreDuplicates: false,
            });

          if (insertError) {
            console.error('❌ Erreur lors de la sauvegarde:', insertError);
          } else {
            console.log(`✅ ${invoices.length} factures synchronisées depuis Stripe`);
          }
        }

        // Récupérer les factures sauvegardées
        const { data: syncedInvoices, error: syncedError } = await supabase
          .from('invoices')
          .select('id, number, status, customer, total, currency, created_at, paid_at, delivery_id, stripe_invoice_id, created_by, updated_at')
          .order('created_at', { ascending: false })
          .limit(100);

        if (syncedError) throw syncedError;
        return NextResponse.json({ success: true, invoices: syncedInvoices ?? [] });
      } catch (stripeError) {
        console.error('❌ Erreur Stripe:', stripeError);
        return NextResponse.json({ success: true, invoices: [] });
      }
    }

    return NextResponse.json({ success: true, invoices: existingInvoices ?? [] });
  } catch (error) {
    return NextResponse.json({ success: false, invoices: [], error: (error as Error).message }, { status: 500 });
  }
}


