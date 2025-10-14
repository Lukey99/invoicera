-- Script SQL sécurisé pour créer la table des paiements
-- Gère les éléments qui pourraient déjà exister

-- Créer la table des paiements (si elle n'existe pas)
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    stripe_payment_intent_id TEXT NOT NULL UNIQUE,
    amount INTEGER NOT NULL, -- Montant en centimes
    currency TEXT NOT NULL DEFAULT 'eur',
    status TEXT NOT NULL CHECK (status IN ('succeeded', 'failed', 'pending', 'canceled')),
    client_secret TEXT,
    metadata JSONB DEFAULT '{}',
    invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Créer les index (s'ils n'existent pas)
CREATE INDEX IF NOT EXISTS idx_payments_stripe_payment_intent_id 
ON public.payments(stripe_payment_intent_id);

CREATE INDEX IF NOT EXISTS idx_payments_status 
ON public.payments(status);

CREATE INDEX IF NOT EXISTS idx_payments_created_at 
ON public.payments(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payments_invoice_id 
ON public.payments(invoice_id);

-- Fonction pour mettre à jour updated_at (si elle n'existe pas)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Supprimer le trigger s'il existe, puis le recréer
DROP TRIGGER IF EXISTS update_payments_updated_at ON public.payments;
CREATE TRIGGER update_payments_updated_at 
    BEFORE UPDATE ON public.payments 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- RLS (Row Level Security) - permettre la lecture à tous les utilisateurs authentifiés
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Supprimer les politiques existantes et les recréer
DROP POLICY IF EXISTS "Allow read access to payments" ON public.payments;
DROP POLICY IF EXISTS "Allow insert access to payments" ON public.payments;
DROP POLICY IF EXISTS "Allow update access to payments" ON public.payments;

-- Politique pour permettre la lecture des paiements
CREATE POLICY "Allow read access to payments" 
ON public.payments 
FOR SELECT 
TO authenticated 
USING (true);

-- Politique pour permettre l'insertion de paiements (pour les webhooks)
CREATE POLICY "Allow insert access to payments" 
ON public.payments 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- Politique pour permettre la mise à jour des paiements
CREATE POLICY "Allow update access to payments" 
ON public.payments 
FOR UPDATE 
TO authenticated 
USING (true);

-- Commentaires sur la table et les colonnes
COMMENT ON TABLE public.payments IS 'Table des paiements Stripe';
COMMENT ON COLUMN public.payments.stripe_payment_intent_id IS 'ID unique du PaymentIntent Stripe';
COMMENT ON COLUMN public.payments.amount IS 'Montant du paiement en centimes';
COMMENT ON COLUMN public.payments.currency IS 'Devise du paiement (ISO 4217)';
COMMENT ON COLUMN public.payments.status IS 'Statut du paiement (succeeded, failed, pending, canceled)';
COMMENT ON COLUMN public.payments.client_secret IS 'Client secret du PaymentIntent Stripe';
COMMENT ON COLUMN public.payments.metadata IS 'Métadonnées du paiement (JSON)';
COMMENT ON COLUMN public.payments.invoice_id IS 'ID de la facture associée (optionnel)';

-- Vérifier que la table a été créée
SELECT 'Table payments créée/mise à jour avec succès!' as message;
