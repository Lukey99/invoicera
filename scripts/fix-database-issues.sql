-- ===== CORRECTION DES PROBLÈMES DE BASE DE DONNÉES =====

-- 1. Supprimer les contraintes de clés étrangères problématiques
ALTER TABLE deliveries DROP CONSTRAINT IF EXISTS fk_deliveries_invoice;
ALTER TABLE invoices DROP CONSTRAINT IF EXISTS fk_invoices_delivery;

-- 2. Ajouter des contraintes de clés étrangères avec des noms uniques
ALTER TABLE deliveries 
ADD CONSTRAINT fk_deliveries_stripe_invoice 
FOREIGN KEY (stripe_invoice_ref_id) REFERENCES invoices(id) ON DELETE SET NULL;

-- 3. Corriger les politiques RLS pour table_views
DROP POLICY IF EXISTS "Users can view their own table views" ON table_views;
DROP POLICY IF EXISTS "Users can create table views" ON table_views;
DROP POLICY IF EXISTS "Users can update their own table views" ON table_views;
DROP POLICY IF EXISTS "Users can delete their own table views" ON table_views;

-- Créer des politiques RLS plus permissives pour le développement
CREATE POLICY "Enable all operations for table_views" ON table_views
FOR ALL USING (true) WITH CHECK (true);

-- 4. Vérifier que les tables existent et ont les bonnes colonnes
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('invoices', 'deliveries', 'clients', 'table_views')
ORDER BY table_name, ordinal_position;

-- 5. Ajouter des données de test pour les vues
INSERT INTO table_views (name, description, table_id, is_default, is_public, config) VALUES
  ('Vue par défaut - Factures', 'Vue standard des factures', 'invoices', true, false, '{"visibleColumns":["number","customer","total","status"],"columnOrder":["number","customer","total","status"],"filters":[],"searchQuery":"","searchFields":["number","customer"],"sortConfig":null,"pageSize":10,"density":"normal","showRowNumbers":false,"stripedRows":true}'),
  ('Vue par défaut - Livraisons', 'Vue standard des livraisons', 'deliveries', true, false, '{"visibleColumns":["reference","status","supplier","delivery_date"],"columnOrder":["reference","status","supplier","delivery_date"],"filters":[],"searchQuery":"","searchFields":["reference","supplier"],"sortConfig":null,"pageSize":10,"density":"normal","showRowNumbers":false,"stripedRows":true}'),
  ('Vue par défaut - Clients', 'Vue standard des clients', 'clients', true, false, '{"visibleColumns":["name","email","type","total_orders"],"columnOrder":["name","email","type","total_orders"],"filters":[],"searchQuery":"","searchFields":["name","email"],"sortConfig":null,"pageSize":10,"density":"normal","showRowNumbers":false,"stripedRows":true}');

-- 6. Vérifier les données
SELECT 'invoices' as table_name, count(*) as count FROM invoices
UNION ALL
SELECT 'deliveries' as table_name, count(*) as count FROM deliveries
UNION ALL
SELECT 'clients' as table_name, count(*) as count FROM clients
UNION ALL
SELECT 'table_views' as table_name, count(*) as count FROM table_views;
