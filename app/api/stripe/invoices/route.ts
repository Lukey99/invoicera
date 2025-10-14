import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);

    const invoices = await stripe.invoices.list({
      limit,
      expand: ['data.customer'],
    });

    const formatted = invoices.data.map(inv => ({
      id: inv.id,
      number: inv.number || inv.id,
      status: inv.status || 'open',
      customer: typeof inv.customer === 'string' ? inv.customer : inv.customer?.name || inv.customer?.id || undefined,
      total: inv.status === 'paid' ? (inv.amount_paid ?? 0) : (inv.amount_due ?? 0), // cents
      currency: inv.currency || 'eur',
      created_at: inv.created ? new Date(inv.created * 1000).toISOString() : undefined,
      paid_at: inv.status === 'paid' && inv.status_transitions?.paid_at
        ? new Date(inv.status_transitions.paid_at * 1000).toISOString()
        : null,
      due_date: inv.due_date ? new Date(inv.due_date * 1000).toISOString() : null,
      delivery_id: null,
      stripe_invoice_id: inv.id,
      created_by: undefined,
      updated_at: inv.created ? new Date(inv.created * 1000).toISOString() : undefined,
      hosted_invoice_url: inv.hosted_invoice_url || undefined,
      invoice_pdf: inv.invoice_pdf || null,
    }));

    return NextResponse.json({ success: true, invoices: formatted, count: formatted.length });
  } catch (error: any) {
    console.error('Erreur /api/stripe/invoices:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Erreur inconnue' }, { status: 500 });
  }
}


