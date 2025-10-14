import { supabase } from './client';
import type { Invoice } from '../../types';

interface StripeInvoiceRow {
  id?: string;
  stripe_invoice_id: string;
  customer_id: string | null;
  amount_paid: number | null; // cents
  amount_due: number | null; // cents
  currency: string | null;
  status: string | null;
  invoice_pdf?: string | null;
  hosted_invoice_url?: string | null;
  created_at: string;
  paid_at?: string | null;
  updated_at?: string | null;
}

export class InvoiceService {
  static async getAll(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('stripe_invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur récupération factures Supabase:', error);
      throw error;
    }

    const rows = (data || []) as StripeInvoiceRow[];
    return rows.map((row): Invoice => ({
      id: row.id || row.stripe_invoice_id,
      number: row.stripe_invoice_id,
      status: row.status || 'open',
      customer: row.customer_id || undefined,
      total: (row.amount_paid ?? row.amount_due ?? 0),
      currency: (row.currency || 'eur') as string,
      created_at: row.created_at,
      paid_at: row.paid_at ?? null,
      delivery_id: null,
      stripe_invoice_id: row.stripe_invoice_id,
      created_by: undefined,
      updated_at: row.updated_at || row.created_at,
      hosted_invoice_url: row.hosted_invoice_url || undefined,
      invoice_pdf: row.invoice_pdf || null,
    }));
  }
}

// NOTE: Ce module utilise la table 'stripe_invoices' pour refléter les factures Stripe réelles.
