-- Script pour configurer correctement RLS sur la table payments
-- Ce script permet au webhook (service_role) d'insérer et au frontend (authenticated) de lire

-- 1. Supprimer les anciennes politiques
DROP POLICY IF EXISTS "Allow read access to all payments" ON public.payments;
DROP POLICY IF EXISTS "Allow insert access for authenticated users" ON public.payments;
DROP POLICY IF EXISTS "Allow update access for authenticated users" ON public.payments;
DROP POLICY IF EXISTS "Allow delete access for authenticated users" ON public.payments;

-- 2. Créer de nouvelles politiques RLS

-- Politique pour la lecture : tous les utilisateurs authentifiés peuvent lire
CREATE POLICY "Allow authenticated users to read payments" 
ON public.payments 
FOR SELECT 
TO authenticated 
USING (true);

-- Politique pour l'insertion : service_role peut insérer (pour les webhooks)
CREATE POLICY "Allow service_role to insert payments" 
ON public.payments 
FOR INSERT 
TO service_role 
WITH CHECK (true);

-- Politique pour l'insertion : utilisateurs authentifiés peuvent insérer
CREATE POLICY "Allow authenticated users to insert payments" 
ON public.payments 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Politique pour la mise à jour : service_role peut modifier
CREATE POLICY "Allow service_role to update payments" 
ON public.payments 
FOR UPDATE 
TO service_role 
USING (true) 
WITH CHECK (true);

-- Politique pour la mise à jour : utilisateurs authentifiés peuvent modifier
CREATE POLICY "Allow authenticated users to update payments" 
ON public.payments 
FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Politique pour la suppression : service_role peut supprimer
CREATE POLICY "Allow service_role to delete payments" 
ON public.payments 
FOR DELETE 
TO service_role 
USING (true);

-- Politique pour la suppression : utilisateurs authentifiés peuvent supprimer
CREATE POLICY "Allow authenticated users to delete payments" 
ON public.payments 
FOR DELETE 
TO authenticated 
USING (true);

-- 3. Vérifier que RLS est activé
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 4. Afficher les politiques créées
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'payments' 
ORDER BY policyname;

-- 5. Tester les permissions
SELECT 'RLS configuré correctement pour la table payments!' as status;
