-- 🎯 Migration simple pour les transactions Stripe
-- Table basique pour sauvegarder les transactions d'un compte Stripe

-- 1. 🧾 Table des transactions Stripe (simplifiée)
CREATE TABLE IF NOT EXISTS stripe_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_transaction_id TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'eur',
  status TEXT NOT NULL,
  description TEXT,
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 📊 Index pour les performances
CREATE INDEX IF NOT EXISTS idx_stripe_transactions_customer 
ON stripe_transactions(stripe_customer_id);

CREATE INDEX IF NOT EXISTS idx_stripe_transactions_status 
ON stripe_transactions(status);

CREATE INDEX IF NOT EXISTS idx_stripe_transactions_created 
ON stripe_transactions(created_at);

-- 3. 🔄 Fonction pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 4. 🎯 Trigger pour updated_at
CREATE TRIGGER update_stripe_transactions_updated_at 
BEFORE UPDATE ON stripe_transactions 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 5. 📋 Commentaires
COMMENT ON TABLE stripe_transactions IS 'Transactions Stripe sauvegardées via webhook';
COMMENT ON COLUMN stripe_transactions.stripe_transaction_id IS 'ID unique de la transaction Stripe';
COMMENT ON COLUMN stripe_transactions.stripe_customer_id IS 'ID du client Stripe';
COMMENT ON COLUMN stripe_transactions.amount IS 'Montant en centimes';
COMMENT ON COLUMN stripe_transactions.status IS 'Statut de la transaction (succeeded, failed, pending)';
