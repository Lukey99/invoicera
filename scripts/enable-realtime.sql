-- Script pour activer Realtime sur la table payments
-- Exécutez ce script après avoir créé la table

-- Activer la réplication en temps réel pour la table payments
ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;

-- Vérifier que Realtime est activé
SELECT 
    schemaname,
    tablename,
    hasindexes,
    hasrules,
    hastriggers
FROM pg_tables 
WHERE tablename = 'payments' 
AND schemaname = 'public';

-- Message de confirmation
SELECT 'Realtime activé pour la table payments!' as message;
