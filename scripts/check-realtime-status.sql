-- Vérifier le statut de Realtime pour la table payments

-- 1. Vérifier si la table est dans la publication Realtime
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

-- 2. Vérifier les publications Realtime
SELECT 
    pubname as publication_name,
    puballtables as all_tables,
    pubinsert as insert_enabled,
    pubupdate as update_enabled,
    pubdelete as delete_enabled
FROM pg_publication 
WHERE pubname = 'supabase_realtime';

-- 3. Vérifier les tables dans la publication
SELECT 
    pubname,
    schemaname,
    tablename
FROM pg_publication_tables 
WHERE pubname = 'supabase_realtime'
ORDER BY tablename;

-- 4. Vérifier les politiques RLS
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

-- 5. Vérifier si RLS est activé
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE tablename = 'payments';
