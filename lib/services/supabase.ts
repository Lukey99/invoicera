import { createClient } from '@/lib/supabase/client';
import { Database } from '@/lib/types/database';

type SupabaseClient = ReturnType<typeof createClient>;

export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient();
  }

  // ===== INVOICES =====
  async getInvoices() {
    const { data, error } = await this.supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getInvoice(id: string) {
    const { data, error } = await this.supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createInvoice(invoice: Database['public']['Tables']['invoices']['Insert']) {
    const { data, error } = await this.supabase
      .from('invoices')
      .insert(invoice)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateInvoice(id: string, updates: Database['public']['Tables']['invoices']['Update']) {
    const { data, error } = await this.supabase
      .from('invoices')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteInvoice(id: string) {
    const { error } = await this.supabase
      .from('invoices')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== DELIVERIES =====
  async getDeliveries() {
    const { data, error } = await this.supabase
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getDelivery(id: string) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createDelivery(delivery: Database['public']['Tables']['deliveries']['Insert']) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .insert(delivery)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateDelivery(id: string, updates: Database['public']['Tables']['deliveries']['Update']) {
    const { data, error } = await this.supabase
      .from('deliveries')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteDelivery(id: string) {
    const { error } = await this.supabase
      .from('deliveries')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== CLIENTS =====
  async getClients() {
    const { data, error } = await this.supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getClient(id: string) {
    const { data, error } = await this.supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createClient(client: Database['public']['Tables']['clients']['Insert']) {
    const { data, error } = await this.supabase
      .from('clients')
      .insert(client)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateClient(id: string, updates: Database['public']['Tables']['clients']['Update']) {
    const { data, error } = await this.supabase
      .from('clients')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteClient(id: string) {
    const { error } = await this.supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== TABLE VIEWS =====
  async getTableViews(tableId: string) {
    const { data, error } = await this.supabase
      .from('table_views')
      .select('*')
      .eq('table_id', tableId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async createTableView(view: Database['public']['Tables']['table_views']['Insert']) {
    const { data, error } = await this.supabase
      .from('table_views')
      .insert(view)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateTableView(id: string, updates: Database['public']['Tables']['table_views']['Update']) {
    const { data, error } = await this.supabase
      .from('table_views')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteTableView(id: string) {
    const { error } = await this.supabase
      .from('table_views')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // ===== HEALTH CHECK =====
  async healthCheck() {
    try {
      const { data, error } = await this.supabase
        .from('information_schema.tables')
        .select('table_name')
        .limit(1);

      if (error) {
        // Test alternatif
        const { error: healthError } = await this.supabase.rpc('version');
        if (healthError) throw healthError;
      }

      return { isConnected: true, error: null };
    } catch (error) {
      return { 
        isConnected: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue' 
      };
    }
  }
}

// Instance singleton
export const supabaseService = new SupabaseService();
