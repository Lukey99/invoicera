import { supabase } from './client';

export interface Client {
  id: string;
  name: string;
  email?: string;
  type?: string;
  category?: string;
  total_orders: number;
  total_value: number;
  last_order_date?: string;
  status: string;
  city?: string;
  country?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateClientData {
  name: string;
  email?: string;
  type?: string;
  category?: string;
  total_orders?: number;
  total_value?: number;
  last_order_date?: string;
  status?: string;
  city?: string;
  country?: string;
}

export interface UpdateClientData {
  name?: string;
  email?: string;
  type?: string;
  category?: string;
  total_orders?: number;
  total_value?: number;
  last_order_date?: string;
  status?: string;
  city?: string;
  country?: string;
}

export class ClientService {
  // Récupérer tous les clients
  static async getAll(): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des clients:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer un client par ID
  static async getById(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erreur lors de la récupération du client:', error);
      return null;
    }

    return data;
  }

  // Créer un nouveau client
  static async create(clientData: CreateClientData): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .insert([clientData])
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la création du client:', error);
      throw error;
    }

    return data;
  }

  // Mettre à jour un client
  static async update(id: string, updateData: UpdateClientData): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour du client:', error);
      throw error;
    }

    return data;
  }

  // Supprimer un client
  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la suppression du client:', error);
      throw error;
    }
  }

  // Récupérer les clients par statut
  static async getByStatus(status: string): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('status', status)
      .order('name', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des clients par statut:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer les clients par type
  static async getByType(type: string): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('type', type)
      .order('name', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des clients par type:', error);
      throw error;
    }

    return data || [];
  }

  // Récupérer les clients par catégorie
  static async getByCategory(category: string): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('category', category)
      .order('name', { ascending: true });

    if (error) {
      console.error('Erreur lors de la récupération des clients par catégorie:', error);
      throw error;
    }

    return data || [];
  }

  // Rechercher des clients
  static async search(query: string): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .or(`name.ilike.%${query}%,email.ilike.%${query}%,city.ilike.%${query}%`)
      .order('name', { ascending: true });

    if (error) {
      console.error('Erreur lors de la recherche de clients:', error);
      throw error;
    }

    return data || [];
  }

  // Mettre à jour les statistiques d'un client
  static async updateStats(id: string, totalOrders: number, totalValue: number, lastOrderDate?: string): Promise<Client> {
    return this.update(id, {
      total_orders: totalOrders,
      total_value: totalValue,
      last_order_date: lastOrderDate,
    });
  }

  // Récupérer les clients les plus actifs
  static async getMostActive(limit: number = 10): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('total_value', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Erreur lors de la récupération des clients les plus actifs:', error);
      throw error;
    }

    return data || [];
  }
}
