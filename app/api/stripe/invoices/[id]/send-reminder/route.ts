import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../../lib/stripe/server';

export async function POST(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoiceId = params.id;
    if (!invoiceId) {
      return NextResponse.json({ error: 'invoiceId manquant' }, { status: 400 });
    }

    // Envoyer la facture par email via Stripe (si émise et envoyable)
    const sent = await stripe.invoices.sendInvoice(invoiceId);

    return NextResponse.json({ success: true, invoice: sent });
  } catch (error: any) {
    console.error('Erreur envoi rappel Stripe:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Erreur envoi rappel' },
      { status: 500 }
    );
  }
}


