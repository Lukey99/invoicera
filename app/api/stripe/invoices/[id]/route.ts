import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../../lib/stripe/server';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    if (!id) return NextResponse.json({ success: false, error: 'id requis' }, { status: 400 });

    const inv = await stripe.invoices.retrieve(id, {
      expand: ['customer', 'lines.data.price.product']
    });

    const formatted = {
      id: inv.id,
      number: inv.number || inv.id,
      status: inv.status || 'open',
      customer:
        typeof inv.customer === 'string'
          ? inv.customer
          : inv.customer?.name || inv.customer?.email || inv.customer?.id,
      total: (typeof (inv as any).total === 'number' ? (inv as any).total : (inv.amount_paid ?? inv.amount_due ?? 0)) as number,
      currency: inv.currency || 'eur',
      created_at: inv.created ? new Date(inv.created * 1000).toISOString() : undefined,
      paid_at:
        inv.status === 'paid' && inv.status_transitions?.paid_at
          ? new Date(inv.status_transitions.paid_at * 1000).toISOString()
          : null,
      due_date: inv.due_date ? new Date(inv.due_date * 1000).toISOString() : null,
      hosted_invoice_url: inv.hosted_invoice_url || undefined,
      invoice_pdf: inv.invoice_pdf || null,
      lines: (inv.lines?.data || []).map((l) => ({
        id: l.id,
        description: l.description || (typeof l.price?.product !== 'string' ? l.price?.product?.name : '') || '—',
        quantity: l.quantity || 1,
        unitAmount: l.price?.unit_amount ?? 0,
        amount: l.amount ?? 0,
      })),
    };

    return NextResponse.json({ success: true, invoice: formatted });
  } catch (error: any) {
    console.error('Erreur /api/stripe/invoices/[id]:', error);
    return NextResponse.json({ success: false, error: error?.message || 'Erreur inconnue' }, { status: 500 });
  }
}


