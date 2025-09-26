import { supabase } from './client';
import { TableView, TableViewConfig } from '../../components/types/tableView';

// Ré-export des types pour faciliter l'importation
export type { TableView, TableViewConfig } from '../../components/types/tableView';

export interface CreateTableViewData {
  name: string;
  description?: string;
  table_id: string;
  is_default?: boolean;
  is_public?: boolean;
  config: TableViewConfig;
}

export interface UpdateTableViewData {
  name?: string;
  description?: string;
  is_default?: boolean;
  is_public?: boolean;
  config?: TableViewConfig;
}

// Fonction de mapping des données de la base vers le type TableView
function mapDbToTableView(dbView: any): TableView {
  return {
    id: dbView.id,
    name: dbView.name,
    description: dbView.description || '',
    tableId: dbView.table_id,
    isDefault: dbView.is_default || false,
    isPublic: dbView.is_public || false,
    createdAt: dbView.created_at,
    updatedAt: dbView.updated_at,
    config: dbView.config || {},
  };
}

export class TableViewService {
  // Récupérer toutes les vues pour une table
  static async getByTableId(tableId: string): Promise<TableView[]> {
    const { data, error } = await supabase
      .from('table_views')
      .select('*')
      .eq('table_id', tableId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des vues de table:', error);
      throw error;
    }

    return (data || []).map(mapDbToTableView);
  }

  // Récupérer une vue par ID
  static async getById(id: string): Promise<TableView | null> {
    const { data, error } = await supabase
      .from('table_views')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erreur lors de la récupération de la vue de table:', error);
      return null;
    }

    return data ? mapDbToTableView(data) : null;
  }

  // Créer une nouvelle vue
  static async create(viewData: CreateTableViewData): Promise<TableView> {
    const { data, error } = await supabase
      .from('table_views')
      .insert([viewData])
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la création de la vue de table:', error);
      throw error;
    }

    return mapDbToTableView(data);
  }

  // Mettre à jour une vue
  static async update(id: string, updateData: UpdateTableViewData): Promise<TableView> {
    const { data, error } = await supabase
      .from('table_views')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erreur lors de la mise à jour de la vue de table:', error);
      throw error;
    }

    return mapDbToTableView(data);
  }

  // Supprimer une vue
  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('table_views')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la suppression de la vue de table:', error);
      throw error;
    }
  }

  // Récupérer la vue par défaut pour une table
  static async getDefaultByTableId(tableId: string): Promise<TableView | null> {
    const { data, error } = await supabase
      .from('table_views')
      .select('*')
      .eq('table_id', tableId)
      .eq('is_default', true)
      .single();

    if (error) {
      console.error('Erreur lors de la récupération de la vue par défaut:', error);
      return null;
    }

    return data;
  }

  // Définir une vue comme par défaut
  static async setAsDefault(id: string, tableId: string): Promise<void> {
    // D'abord, désactiver toutes les autres vues par défaut pour cette table
    await supabase
      .from('table_views')
      .update({ is_default: false })
      .eq('table_id', tableId)
      .eq('is_default', true);

    // Ensuite, définir cette vue comme par défaut
    const { error } = await supabase
      .from('table_views')
      .update({ is_default: true })
      .eq('id', id);

    if (error) {
      console.error('Erreur lors de la définition de la vue par défaut:', error);
      throw error;
    }
  }

  // Récupérer les vues publiques pour une table
  static async getPublicByTableId(tableId: string): Promise<TableView[]> {
    const { data, error } = await supabase
      .from('table_views')
      .select('*')
      .eq('table_id', tableId)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la récupération des vues publiques:', error);
      throw error;
    }

    return data || [];
  }

  // Dupliquer une vue
  static async duplicate(id: string, newName: string): Promise<TableView> {
    const originalView = await this.getById(id);
    if (!originalView) {
      throw new Error('Vue non trouvée');
    }

    const duplicatedView: CreateTableViewData = {
      name: newName,
      description: originalView.description,
      table_id: originalView.tableId,
      is_default: false,
      is_public: false,
      config: originalView.config,
    };

    return this.create(duplicatedView);
  }

  // Rechercher des vues
  static async search(query: string, tableId?: string): Promise<TableView[]> {
    let queryBuilder = supabase
      .from('table_views')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`);

    if (tableId) {
      queryBuilder = queryBuilder.eq('table_id', tableId);
    }

    const { data, error } = await queryBuilder.order('created_at', { ascending: false });

    if (error) {
      console.error('Erreur lors de la recherche de vues:', error);
      throw error;
    }

    return (data || []).map(mapDbToTableView);
  }
}
