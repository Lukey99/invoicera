import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../../lib/stripe/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lastDays = parseInt(searchParams.get('last_days') || '30', 10);
    const since = Math.floor((Date.now() - lastDays * 24 * 60 * 60 * 1000) / 1000);

    // Récupérer jusqu'à 100 factures récentes (suffisant pour dashboard)
    const invoices = await stripe.invoices.list({
      limit: 100,
      created: { gte: since },
      expand: ['data.lines.data.price.product']
    });

    let productsSold = 0;
    let paidInvoices = 0;

    for (const inv of invoices.data) {
      if (inv.status === 'paid') paidInvoices++;
      const lines = inv.lines?.data || [];
      for (const l of lines) {
        const qty = typeof l.quantity === 'number' ? l.quantity : 1;
        productsSold += qty;
      }
    }

    return NextResponse.json({
      success: true,
      lastDays,
      productsSold,
      paidInvoices,
      count: invoices.data.length,
    });
  } catch (error: any) {
    console.error('Erreur /api/stripe/invoices/metrics:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Erreur inconnue' }, { status: 500 });
  }
}


