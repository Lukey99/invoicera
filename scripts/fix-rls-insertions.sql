-- Corriger RLS pour permettre les insertions et notifications

-- 1. Supprimer toutes les politiques existantes
DROP POLICY IF EXISTS "Allow authenticated users to read payments" ON public.payments;
DROP POLICY IF EXISTS "Allow service_role to insert payments" ON public.payments;
DROP POLICY IF EXISTS "Allow authenticated users to insert payments" ON public.payments;
DROP POLICY IF EXISTS "Allow service_role to update payments" ON public.payments;
DROP POLICY IF EXISTS "Allow authenticated users to update payments" ON public.payments;
DROP POLICY IF EXISTS "Allow service_role to delete payments" ON public.payments;
DROP POLICY IF EXISTS "Allow authenticated users to delete payments" ON public.payments;

-- 2. Créer des politiques plus simples et permissives

-- Lecture : tous les utilisateurs authentifiés
CREATE POLICY "Enable read access for all users" 
ON public.payments 
FOR SELECT 
USING (true);

-- Insertion : service_role et authenticated
CREATE POLICY "Enable insert for service_role" 
ON public.payments 
FOR INSERT 
TO service_role 
WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users" 
ON public.payments 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Mise à jour : service_role et authenticated
CREATE POLICY "Enable update for service_role" 
ON public.payments 
FOR UPDATE 
TO service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users" 
ON public.payments 
FOR UPDATE 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Suppression : service_role et authenticated
CREATE POLICY "Enable delete for service_role" 
ON public.payments 
FOR DELETE 
TO service_role 
USING (true);

CREATE POLICY "Enable delete for authenticated users" 
ON public.payments 
FOR DELETE 
TO authenticated 
USING (true);

-- 3. Vérifier que RLS est activé
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 4. Afficher les nouvelles politiques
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

SELECT 'RLS corrigé pour les insertions!' as status;
