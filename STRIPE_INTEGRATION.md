# 💳 Intégration Stripe - Guide Complet

Ce guide explique comment configurer et utiliser l'intégration Stripe complète avec webhooks et WebSocket.

## 🚀 Fonctionnalités

- ✅ **Webhooks Stripe** : Capture automatique des paiements
- ✅ **Base de données** : Enregistrement des paiements en temps réel
- ✅ **WebSocket** : Notifications en temps réel au frontend
- ✅ **Interface utilisateur** : Affichage des paiements et notifications
- ✅ **Tests** : Scripts de test pour valider l'intégration

## 📋 Prérequis

1. **Compte Stripe** avec accès à l'environnement de test
2. **Projet Supabase** configuré
3. **Variables d'environnement** configurées

## ⚙️ Configuration

### 1. Variables d'environnement

Ajoutez ces variables à votre `.env.local` :

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# WebSocket Configuration
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 2. Configuration Stripe

1. **Récupérez vos clés** dans le [Dashboard Stripe](https://dashboard.stripe.com/test/apikeys)
2. **Configurez un webhook** :
   - URL : `https://votre-domaine.com/api/webhooks/stripe`
   - Événements : `payment_intent.succeeded`, `payment_intent.payment_failed`, `checkout.session.completed`

### 3. Base de données Supabase

Exécutez la migration SQL pour créer la table des paiements :

```sql
-- Voir le fichier supabase/migrations/001_create_payments_table.sql
```

## 🏃‍♂️ Démarrage

### 1. Installer les dépendances

```bash
npm install
```

### 2. Démarrer le serveur WebSocket

```bash
# Terminal 1
npm run websocket
```

### 3. Démarrer l'application Next.js

```bash
# Terminal 2
npm run dev
```

### 4. Tester l'intégration

```bash
# Terminal 3
npm run test:stripe
```

## 🔧 Utilisation

### Webhook Stripe

Le webhook est accessible à l'adresse :
```
POST /api/webhooks/stripe
```

Il traite automatiquement :
- `payment_intent.succeeded` : Paiement réussi
- `payment_intent.payment_failed` : Paiement échoué
- `checkout.session.completed` : Session de checkout terminée

### Composants React

#### PaymentsList
```tsx
import PaymentsList from '../components/PaymentsList';

<PaymentsList 
  showRecentOnly={true}
  limit={5}
/>
```

#### PaymentNotifications
```tsx
import PaymentNotifications from '../components/PaymentNotifications';

<PaymentNotifications 
  maxNotifications={3}
  autoHideDelay={8000}
/>
```

### Hook usePayments

```tsx
import { usePayments } from '../hooks/usePayments';

const { 
  payments, 
  loading, 
  error, 
  refreshPayments,
  getPaymentsByStatus,
  getRecentPayments 
} = usePayments();
```

### Hook useWebSocket

```tsx
import { useWebSocket } from '../hooks/useWebSocket';

const { 
  isConnected, 
  lastMessage, 
  sendMessage 
} = useWebSocket({
  onMessage: (message) => {
    console.log('Message reçu:', message);
  }
});
```

## 🧪 Tests

### Test d'intégration complet

```bash
npm run test:stripe
```

Ce script teste :
- ✅ Connexion Stripe
- ✅ Connexion Supabase
- ✅ Création de PaymentIntent
- ✅ Webhook endpoint
- ✅ Insertion en base de données

### Test manuel

1. **Créer un PaymentIntent** via l'API Stripe
2. **Simuler un webhook** avec Stripe CLI
3. **Vérifier l'enregistrement** en base de données
4. **Observer les notifications** en temps réel

## 📊 Structure de la base de données

### Table `payments`

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `stripe_payment_intent_id` | TEXT | ID du PaymentIntent Stripe |
| `amount` | INTEGER | Montant en centimes |
| `currency` | TEXT | Devise (ISO 4217) |
| `status` | TEXT | Statut du paiement |
| `client_secret` | TEXT | Client secret Stripe |
| `metadata` | JSONB | Métadonnées |
| `invoice_id` | UUID | ID de la facture (optionnel) |
| `created_at` | TIMESTAMP | Date de création |
| `updated_at` | TIMESTAMP | Date de mise à jour |

## 🔄 Flux de données

```mermaid
graph TD
    A[Paiement Stripe] --> B[Webhook Stripe]
    B --> C[API /api/webhooks/stripe]
    C --> D[Enregistrement BDD]
    D --> E[WebSocket Notification]
    E --> F[Frontend React]
    F --> G[Affichage temps réel]
```

## 🐛 Dépannage

### Webhook non reçu

1. Vérifiez l'URL du webhook dans Stripe
2. Vérifiez que le serveur est accessible
3. Vérifiez la signature du webhook

### WebSocket non connecté

1. Vérifiez que le serveur WebSocket est démarré
2. Vérifiez l'URL WebSocket dans les variables d'environnement
3. Vérifiez les logs du serveur WebSocket

### Erreurs de base de données

1. Vérifiez la connexion Supabase
2. Vérifiez les permissions RLS
3. Vérifiez la structure de la table

## 📚 Ressources

- [Documentation Stripe](https://stripe.com/docs)
- [Documentation Supabase](https://supabase.com/docs)
- [WebSocket MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

## 🆘 Support

En cas de problème, vérifiez :
1. Les logs de l'application
2. Les logs du serveur WebSocket
3. Les logs Stripe dans le dashboard
4. Les logs Supabase dans le dashboard
