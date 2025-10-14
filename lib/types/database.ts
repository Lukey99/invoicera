export interface Database {
  public: {
    Tables: {
      invoices: {
        Row: {
          id: string;
          number: string | null;
          status: string;
          customer: string | null;
          total: number;
          currency: string;
          created_at: string;
          paid_at: string | null;
          delivery_id: string | null;
          created_by: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          number?: string | null;
          status: string;
          customer?: string | null;
          total: number;
          currency: string;
          created_at?: string;
          paid_at?: string | null;
          delivery_id?: string | null;
          created_by?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          number?: string | null;
          status?: string;
          customer?: string | null;
          total?: number;
          currency?: string;
          created_at?: string;
          paid_at?: string | null;
          delivery_id?: string | null;
          created_by?: string | null;
          updated_at?: string;
        };
      };
      deliveries: {
        Row: {
          id: string;
          reference: string;
          status: string;
          stripe_invoice_ref_id: string | null;
          collection: string | null;
          season: string | null;
          supplier: string | null;
          order_quantity: number | null;
          delivery_date: string | null;
          category: string | null;
          priority: 'low' | 'medium' | 'high' | null;
          assignee: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          reference: string;
          status: string;
          stripe_invoice_ref_id?: string | null;
          collection?: string | null;
          season?: string | null;
          supplier?: string | null;
          order_quantity?: number | null;
          delivery_date?: string | null;
          category?: string | null;
          priority?: 'low' | 'medium' | 'high' | null;
          assignee?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          reference?: string;
          status?: string;
          stripe_invoice_ref_id?: string | null;
          collection?: string | null;
          season?: string | null;
          supplier?: string | null;
          order_quantity?: number | null;
          delivery_date?: string | null;
          category?: string | null;
          priority?: 'low' | 'medium' | 'high' | null;
          assignee?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          name: string;
          email: string | null;
          type: string | null;
          category: string | null;
          total_orders: number | null;
          total_value: number | null;
          last_order_date: string | null;
          status: string | null;
          city: string | null;
          country: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email?: string | null;
          type?: string | null;
          category?: string | null;
          total_orders?: number | null;
          total_value?: number | null;
          last_order_date?: string | null;
          status?: string | null;
          city?: string | null;
          country?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string | null;
          type?: string | null;
          category?: string | null;
          total_orders?: number | null;
          total_value?: number | null;
          last_order_date?: string | null;
          status?: string | null;
          city?: string | null;
          country?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      table_views: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          table_id: string;
          is_default: boolean;
          is_public: boolean;
          config: any; // JSON object
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          description?: string | null;
          table_id: string;
          is_default?: boolean;
          is_public?: boolean;
          config: any; // JSON object
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          table_id?: string;
          is_default?: boolean;
          is_public?: boolean;
          config?: any; // JSON object
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          stripe_payment_intent_id: string;
          amount: number;
          currency: string;
          status: 'succeeded' | 'failed' | 'pending' | 'canceled';
          client_secret: string | null;
          metadata: any; // JSON object
          invoice_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          stripe_payment_intent_id: string;
          amount: number;
          currency: string;
          status: 'succeeded' | 'failed' | 'pending' | 'canceled';
          client_secret?: string | null;
          metadata?: any; // JSON object
          invoice_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          stripe_payment_intent_id?: string;
          amount?: number;
          currency?: string;
          status?: 'succeeded' | 'failed' | 'pending' | 'canceled';
          client_secret?: string | null;
          metadata?: any; // JSON object
          invoice_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
