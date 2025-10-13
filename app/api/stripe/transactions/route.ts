import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * 🎯 API pour récupérer les transactions Stripe sauvegardées
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const customerId = searchParams.get('customer_id');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    console.log('📊 Récupération des transactions:', { customerId, status, limit, offset });

    // 1. 🎯 Construire la requête
    let query = supabase
      .from('stripe_transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // 2. 🔍 Appliquer les filtres
    if (customerId) {
      query = query.eq('stripe_customer_id', customerId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    // 3. 📊 Exécuter la requête
    const { data: transactions, error, count } = await query;

    if (error) {
      console.error('❌ Erreur récupération transactions:', error);
      return NextResponse.json({ error: 'Erreur base de données' }, { status: 500 });
    }

    // 4. 📈 Calculer les métriques
    const metrics = await calculateTransactionMetrics(customerId);

    return NextResponse.json({
      transactions: transactions || [],
      pagination: {
        limit,
        offset,
        total: count || 0,
        has_more: (count || 0) > offset + limit
      },
      metrics
    });

  } catch (error) {
    console.error('❌ Erreur API transactions:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

/**
 * 📊 Calculer les métriques des transactions
 */
async function calculateTransactionMetrics(customerId?: string | null) {
  try {
    let query = supabase
      .from('stripe_transactions')
      .select('amount, status, currency, created_at');

    if (customerId) {
      query = query.eq('stripe_customer_id', customerId);
    }

    const { data: transactions, error } = await query;

    if (error || !transactions) {
      return {
        total_transactions: 0,
        total_amount: 0,
        successful_transactions: 0,
        failed_transactions: 0,
        success_rate: 0
      };
    }

    const totalTransactions = transactions.length;
    const successfulTransactions = transactions.filter(t => t.status === 'succeeded').length;
    const failedTransactions = transactions.filter(t => t.status === 'failed').length;
    const totalAmount = transactions
      .filter(t => t.status === 'succeeded')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      total_transactions: totalTransactions,
      total_amount: totalAmount,
      successful_transactions: successfulTransactions,
      failed_transactions: failedTransactions,
      success_rate: totalTransactions > 0 ? (successfulTransactions / totalTransactions) * 100 : 0
    };

  } catch (error) {
    console.error('❌ Erreur calcul métriques:', error);
    return {
      total_transactions: 0,
      total_amount: 0,
      successful_transactions: 0,
      failed_transactions: 0,
      success_rate: 0
    };
  }
}
