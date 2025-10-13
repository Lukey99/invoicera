# 🎯 Webhook Stripe Simple pour Invoicera

## 📋 Description

Webhook Stripe simple et fonctionnel pour sauvegarder les transactions d'un compte Stripe dans Supabase. Cette implémentation se concentre sur l'essentiel : récupérer et stocker les transactions Stripe.

## 🚀 Fonctionnalités

### ✅ **Webhook Fonctionnel**
- **Validation de signature** Stripe sécurisée
- **Sauvegarde automatique** des transactions
- **Gestion des erreurs** robuste
- **Logs détaillés** pour le debugging

### ✅ **Types d'Événements Supportés**
- `payment_intent.succeeded` - Paiements réussis
- `payment_intent.payment_failed` - Paiements échoués
- `invoice.payment_succeeded` - Factures payées
- `invoice.payment_failed` - Factures en échec

### ✅ **API de Récupération**
- **Endpoint** : `/api/stripe/transactions`
- **Filtres** : par client, statut, pagination
- **Métriques** : calculs automatiques des statistiques

### ✅ **Interface Utilisateur**
- **Page** : `/stripe/transactions`
- **Tableau** des transactions sauvegardées
- **Métriques** en temps réel
- **Pagination** et filtres

## 🛠️ Installation

### 1. **Base de Données**
```sql
-- Exécuter la migration
-- Fichier: supabase-migrations-transactions.sql
```

### 2. **Variables d'Environnement**
```env
# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. **Configuration Webhook Stripe**
1. Aller dans le dashboard Stripe
2. Webhooks → Ajouter un endpoint
3. URL : `https://votre-domaine.com/api/stripe/webhook-simple`
4. Événements à écouter :
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

## 📊 Structure de la Base de Données

### Table `stripe_transactions`
```sql
CREATE TABLE stripe_transactions (
  id UUID PRIMARY KEY,
  stripe_transaction_id TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  amount BIGINT NOT NULL,
  currency TEXT DEFAULT 'eur',
  status TEXT NOT NULL,
  description TEXT,
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
);
```

## 🔧 Utilisation

### **1. Webhook (Automatique)**
Le webhook se déclenche automatiquement quand Stripe envoie un événement :
```typescript
// Exemple d'événement reçu
{
  "type": "payment_intent.succeeded",
  "data": {
    "object": {
      "id": "pi_1234567890",
      "amount": 2000,
      "currency": "eur",
      "customer": "cus_1234567890",
      "status": "succeeded"
    }
  }
}
```

### **2. API de Récupération**
```typescript
// Récupérer toutes les transactions
GET /api/stripe/transactions

// Filtrer par client
GET /api/stripe/transactions?customer_id=cus_1234567890

// Filtrer par statut
GET /api/stripe/transactions?status=succeeded

// Pagination
GET /api/stripe/transactions?limit=20&offset=0
```

### **3. Interface Utilisateur**
Accéder à `/stripe/transactions` pour voir :
- Liste des transactions sauvegardées
- Métriques en temps réel
- Filtres et pagination

## 📈 Métriques Disponibles

- **Total Transactions** : Nombre total de transactions
- **Montant Total** : Somme des transactions réussies
- **Taux de Succès** : Pourcentage de transactions réussies
- **Transactions Échouées** : Nombre d'échecs

## 🧪 Test du Webhook

### **1. Test Local avec Stripe CLI**
```bash
# Installer Stripe CLI
npm install -g stripe

# Se connecter
stripe login

# Écouter les webhooks
stripe listen --forward-to localhost:3000/api/stripe/webhook-simple
```

### **2. Test avec des Données Réelles**
1. Créer une transaction de test dans Stripe
2. Vérifier les logs du webhook
3. Vérifier la base de données Supabase
4. Vérifier l'interface utilisateur

## 🔍 Debugging

### **Logs du Webhook**
```typescript
// Les logs apparaissent dans la console
console.log('🎯 Événement Stripe reçu:', event.type);
console.log('✅ Transaction sauvegardée:', paymentIntent.id);
```

### **Vérification Base de Données**
```sql
-- Vérifier les transactions sauvegardées
SELECT * FROM stripe_transactions ORDER BY created_at DESC;

-- Compter par statut
SELECT status, COUNT(*) FROM stripe_transactions GROUP BY status;
```

## 🚀 Déploiement

### **1. Variables d'Environnement Production**
```env
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_production_key
```

### **2. Configuration Webhook Production**
- URL : `https://votre-domaine.com/api/stripe/webhook-simple`
- Événements : Mêmes que le test
- Mode : Live

## 📝 Exemple de Réponse API

```json
{
  "transactions": [
    {
      "id": "uuid-123",
      "stripe_transaction_id": "pi_1234567890",
      "stripe_customer_id": "cus_1234567890",
      "amount": 2000,
      "currency": "eur",
      "status": "succeeded",
      "description": "Paiement réussi",
      "payment_method": "card",
      "created_at": "2025-01-17T10:00:00Z"
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "total": 1,
    "has_more": false
  },
  "metrics": {
    "total_transactions": 1,
    "total_amount": 2000,
    "successful_transactions": 1,
    "failed_transactions": 0,
    "success_rate": 100
  }
}
```

## 🎯 Prochaines Étapes

1. **Tester** le webhook avec des données réelles
2. **Configurer** les événements Stripe
3. **Vérifier** la sauvegarde en base
4. **Personnaliser** l'interface selon vos besoins
5. **Ajouter** d'autres types d'événements si nécessaire

---

**Ce webhook simple vous permet de commencer à sauvegarder les transactions Stripe immédiatement, sans complexité inutile !** 🚀
