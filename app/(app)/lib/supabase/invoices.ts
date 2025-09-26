import { supabase } from './client';

export interface Invoice {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
  created_at?: string;
  paid_at?: string | null;
  delivery_id?: string | null;
  stripe_invoice_id?: string;
  created_by?: string;
  updated_at?: string;
}

export interface CreateInvoiceData {
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency?: string;
  paid_at?: string | null;
  delivery_id?: string | null;
  stripe_invoice_id?: string;
}

export interface UpdateInvoiceData {
  number?: string;
  status?: string;
  customer?: string;
  total?: number;
  currency?: string;
  paid_at?: string | null;
  delivery_id?: string | null;
  stripe_invoice_id?: string;
}

export class InvoiceService {
  // Récupérer toutes les factures
  static async getAll(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des factures:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer une facture par ID
  static async getById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erreur lors de la récupération de la facture:', error);
      return null;
    }

    return data;
  }

  // Créer une nouvelle facture
  static async create(invoiceData: CreateInvoiceData): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .insert([invoiceData])
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la création de la facture:', error);
      throw error;
    }

    return data;
  }

  // Mettre à jour une facture
  static async update(id: string, updateData: UpdateInvoiceData): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de la facture:', error);
      throw error;
    }

    return data;
  }

  // Supprimer une facture
  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la suppression de la facture:', error);
      throw error;
    }
  }

  // Récupérer les factures par statut
  static async getByStatus(status: string): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des factures par statut:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer les factures payées
  static async getPaid(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .not('paid_at', 'is', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des factures payées:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer les factures sans livraison
  static async getWithoutDelivery(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .not('paid_at', 'is', null)
      .is('delivery_id', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des factures sans livraison:', error);
      throw error;
    }

    return data || [];
  }

  // Rechercher des factures
  static async search(query: string): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .or(`number.ilike.%${query}%,customer.ilike.%${query}%,stripe_invoice_id.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la recherche de factures:', error);
      throw error;
    }

    return data || [];
  }
}
