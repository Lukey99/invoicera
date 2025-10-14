-- Forcer l'activation de Realtime pour la table payments

-- 1. Supprimer la table de la publication si elle existe
ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS public.payments;

-- 2. Ajouter la table à la publication Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;

-- 3. Vérifier que c'est bien ajouté
SELECT 
    schemaname,
    tablename,
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM pg_publication_tables ppt 
            WHERE ppt.pubname = 'supabase_realtime' 
            AND ppt.relid = c.oid
        ) THEN 'Enabled'
        ELSE 'Disabled'
    END AS realtime_status
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind = 'r' 
AND n.nspname = 'public' 
AND c.relname = 'payments';

-- 4. Afficher toutes les tables dans la publication
SELECT 
    pubname,
    schemaname,
    tablename
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

SELECT 'Realtime forcé pour la table payments!' as status;
