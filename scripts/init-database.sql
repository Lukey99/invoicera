-- Script d'initialisation de la base de données Supabase pour Invoicera
-- Exécutez ce script dans l'éditeur SQL de Supabase

-- ===== TABLE INVOICES =====
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'open',
  customer VARCHAR(255),
  total INTEGER NOT NULL, -- Montant en centimes
  currency VARCHAR(3) NOT NULL DEFAULT 'eur',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE,
  delivery_id UUID REFERENCES deliveries(id),
  stripe_invoice_id VARCHAR(255) UNIQUE,
  created_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== TABLE DELIVERIES =====
CREATE TABLE IF NOT EXISTS deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference VARCHAR(255) NOT NULL UNIQUE,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  stripe_invoice_ref_id UUID REFERENCES invoices(id),
  collection VARCHAR(255),
  season VARCHAR(255),
  supplier VARCHAR(255),
  order_quantity INTEGER,
  delivery_date DATE,
  category VARCHAR(100),
  priority VARCHAR(10) CHECK (priority IN ('low', 'medium', 'high')),
  assignee VARCHAR(255),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== TABLE CLIENTS =====
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  type VARCHAR(100),
  category VARCHAR(100),
  total_orders INTEGER DEFAULT 0,
  total_value INTEGER DEFAULT 0, -- Montant en centimes
  last_order_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'active',
  city VARCHAR(255),
  country VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== TABLE TABLE_VIEWS =====
CREATE TABLE IF NOT EXISTS table_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  table_id VARCHAR(100) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT FALSE,
  config JSONB NOT NULL DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===== INDEXES =====
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at);
CREATE INDEX IF NOT EXISTS idx_invoices_stripe_id ON invoices(stripe_invoice_id);

CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_reference ON deliveries(reference);
CREATE INDEX IF NOT EXISTS idx_deliveries_created_at ON deliveries(created_at);
CREATE INDEX IF NOT EXISTS idx_deliveries_invoice_ref ON deliveries(stripe_invoice_ref_id);

CREATE INDEX IF NOT EXISTS idx_clients_name ON clients(name);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_type ON clients(type);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(status);

CREATE INDEX IF NOT EXISTS idx_table_views_table_id ON table_views(table_id);
CREATE INDEX IF NOT EXISTS idx_table_views_created_by ON table_views(created_by);
CREATE INDEX IF NOT EXISTS idx_table_views_is_default ON table_views(is_default);

-- ===== ROW LEVEL SECURITY (RLS) =====
-- Activer RLS sur toutes les tables
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE table_views ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour les factures
CREATE POLICY "Users can view their own invoices" ON invoices
  FOR SELECT USING (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can insert their own invoices" ON invoices
  FOR INSERT WITH CHECK (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can update their own invoices" ON invoices
  FOR UPDATE USING (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can delete their own invoices" ON invoices
  FOR DELETE USING (auth.uid() = created_by OR created_by IS NULL);

-- Politiques RLS pour les livraisons
CREATE POLICY "Users can view their own deliveries" ON deliveries
  FOR SELECT USING (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can insert their own deliveries" ON deliveries
  FOR INSERT WITH CHECK (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can update their own deliveries" ON deliveries
  FOR UPDATE USING (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can delete their own deliveries" ON deliveries
  FOR DELETE USING (auth.uid() = created_by OR created_by IS NULL);

-- Politiques RLS pour les clients
CREATE POLICY "Users can view all clients" ON clients
  FOR SELECT USING (true);

CREATE POLICY "Users can insert clients" ON clients
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update clients" ON clients
  FOR UPDATE USING (true);

CREATE POLICY "Users can delete clients" ON clients
  FOR DELETE USING (true);

-- Politiques RLS pour les vues de table
CREATE POLICY "Users can view their own table views" ON table_views
  FOR SELECT USING (auth.uid() = created_by OR is_public = true);

CREATE POLICY "Users can insert their own table views" ON table_views
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own table views" ON table_views
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own table views" ON table_views
  FOR DELETE USING (auth.uid() = created_by);

-- ===== TRIGGERS POUR UPDATED_AT =====
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at BEFORE UPDATE ON deliveries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_table_views_updated_at BEFORE UPDATE ON table_views
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===== DONNÉES DE TEST =====
-- Insérer quelques données de test (optionnel)
INSERT INTO invoices (id, number, status, customer, total, currency, created_at, paid_at, stripe_invoice_id) VALUES
  ('in_001', 'INV-2025-001', 'paid', 'Boutique Mode Paris', 125000, 'eur', '2025-01-15T10:00:00Z', '2025-01-16T14:30:00Z', 'stripe_in_001'),
  ('in_002', 'INV-2025-002', 'open', 'Fashion Store Lyon', 85000, 'eur', '2025-01-10T09:00:00Z', NULL, 'stripe_in_002'),
  ('in_003', 'INV-2025-003', 'paid', 'Kids Fashion', 32000, 'eur', '2025-01-08T08:00:00Z', '2025-01-09T11:15:00Z', 'stripe_in_003')
ON CONFLICT (id) DO NOTHING;

INSERT INTO deliveries (id, reference, status, stripe_invoice_ref_id, collection, supplier, order_quantity, delivery_date, category, priority) VALUES
  ('del_001', 'LIV-2025-00001', 'in_transit', 'in_001', 'Printemps 2025', 'Textile Paris', 2500, '2025-03-15', 'Femme', 'high'),
  ('del_002', 'LIV-2025-00002', 'delivered', 'in_003', 'Été 2025', 'Textile Junior', 5000, '2025-01-20', 'Enfant', 'high'),
  ('del_003', 'LIV-2025-00003', 'pending', NULL, 'Automne 2025', 'Cuir & Co', 1200, '2025-08-30', 'Chaussures', 'medium')
ON CONFLICT (id) DO NOTHING;

INSERT INTO clients (id, name, email, type, category, total_orders, total_value, last_order_date, status, city, country) VALUES
  ('client_001', 'Boutique Mode Paris', 'contact@boutiquemodeparis.com', 'Boutique', 'Femme', 15, 125000, '2025-01-15T10:00:00Z', 'active', 'Paris', 'France'),
  ('client_002', 'Fashion Store Lyon', 'info@fashionstorelyon.com', 'Chaîne', 'Mixte', 8, 85000, '2025-01-10T09:00:00Z', 'active', 'Lyon', 'France'),
  ('client_003', 'Kids Fashion', 'orders@kidsfashion.com', 'Spécialisé', 'Enfant', 12, 32000, '2025-01-08T08:00:00Z', 'active', 'Marseille', 'France')
ON CONFLICT (id) DO NOTHING;

-- Mettre à jour les références de livraison dans les factures
UPDATE invoices SET delivery_id = 'del_001' WHERE id = 'in_001';
UPDATE invoices SET delivery_id = 'del_002' WHERE id = 'in_003';
