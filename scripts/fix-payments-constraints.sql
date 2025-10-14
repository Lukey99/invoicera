-- Corriger les contraintes de la table payments

-- 1. Supprimer l'ancienne contrainte de statut
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_status_check;

-- 2. Créer une nouvelle contrainte plus permissive
ALTER TABLE public.payments ADD CONSTRAINT payments_status_check 
CHECK (status IN ('succeeded', 'failed', 'pending', 'canceled', 'completed', 'processing'));

-- 3. Vérifier les contraintes existantes
SELECT 
    conname as constraint_name,
    contype as constraint_type,
    consrc as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'public.payments'::regclass;

-- 4. Afficher les colonnes et leurs types
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'payments' 
AND table_schema = 'public'
ORDER BY ordinal_position;

SELECT 'Contraintes corrigées pour la table payments!' as status;
