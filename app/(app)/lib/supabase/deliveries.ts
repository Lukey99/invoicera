import { supabase } from './client';

export interface Delivery {
  id: string;
  reference: string;
  status: string;
  stripe_invoice_ref_id?: string | null;
  collection?: string;
  season?: string;
  supplier?: string;
  order_quantity?: number;
  delivery_date?: string;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  assignee?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDeliveryData {
  reference: string;
  status?: string;
  stripe_invoice_ref_id?: string | null;
  collection?: string;
  season?: string;
  supplier?: string;
  order_quantity?: number;
  delivery_date?: string;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  assignee?: string;
}

export interface UpdateDeliveryData {
  reference?: string;
  status?: string;
  stripe_invoice_ref_id?: string | null;
  collection?: string;
  season?: string;
  supplier?: string;
  order_quantity?: number;
  delivery_date?: string;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  assignee?: string;
}

export class DeliveryService {
  // Récupérer toutes les livraisons
  static async getAll(): Promise<Delivery[]> {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des livraisons:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer une livraison par ID
  static async getById(id: string): Promise<Delivery | null> {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erreur lors de la récupération de la livraison:', error);
      return null;
    }

    return data;
  }

  // Créer une nouvelle livraison
  static async create(deliveryData: CreateDeliveryData): Promise<Delivery> {
    const { data, error } = await supabase
      .from('deliveries')
      .insert([deliveryData])
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la création de la livraison:', error);
      throw error;
    }

    return data;
  }

  // Mettre à jour une livraison
  static async update(id: string, updateData: UpdateDeliveryData): Promise<Delivery> {
    const { data, error } = await supabase
      .from('deliveries')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de la livraison:', error);
      throw error;
    }

    return data;
  }

  // Supprimer une livraison
  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('deliveries')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la suppression de la livraison:', error);
      throw error;
    }
  }

  // Récupérer les livraisons par statut
  static async getByStatus(status: string): Promise<Delivery[]> {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des livraisons par statut:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer les livraisons en retard
  static async getOverdue(): Promise<Delivery[]> {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .lt('delivery_date', today)
      .neq('status', 'delivered')
      .order('delivery_date', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des livraisons en retard:', error);
      throw error;
    }

    return data || [];
  }

  // Rechercher des livraisons
  static async search(query: string): Promise<Delivery[]> {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .or(`reference.ilike.%${query}%,collection.ilike.%${query}%,supplier.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la recherche de livraisons:', error);
      throw error;
    }

    return data || [];
  }

  // Créer une livraison à partir d'une facture
  static async createFromInvoice(invoiceId: string, deliveryData: Omit<CreateDeliveryData, 'stripe_invoice_ref_id'>): Promise<Delivery> {
    const deliveryWithInvoice = {
      ...deliveryData,
      stripe_invoice_ref_id: invoiceId,
    };

    return this.create(deliveryWithInvoice);
  }

  // Mettre à jour le statut d'une livraison
  static async updateStatus(id: string, status: string): Promise<Delivery> {
    return this.update(id, { status });
  }
}
