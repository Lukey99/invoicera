# 🧪 Guide Complet : Tester la Connexion Stripe

## 📋 Vue d'ensemble

Ce guide vous accompagne pour tester et vérifier que votre connexion Stripe fonctionne correctement dans Invoicera.

## 🚀 Étapes de Test

### **1. Prérequis**

#### ✅ **Variables d'environnement configurées**
Vérifiez que votre fichier `.env.local` contient :

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_51...  # Clé secrète Stripe
STRIPE_WEBHOOK_SECRET=whsec_...  # Secret du webhook

# Supabase Configuration  
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Clé de service Supabase
```

#### ✅ **Serveur de développement démarré**
```bash
npm run dev
```

### **2. Test de Connexion Stripe**

#### **Étape 1 : Accéder à la page de test**
```
http://localhost:3000/stripe/test-connection
```

#### **Étape 2 : Lancer le test automatique**
- La page lance automatiquement le test au chargement
- Cliquez sur "Relancer le test" si nécessaire

#### **Étape 3 : Vérifier les résultats**

**✅ Si le test réussit, vous verrez :**
- 🎉 **"Connexion Stripe réussie !"**
- 📊 **Informations du compte Stripe** (ID, pays, type)
- ✅ **Tous les tests passent** (connexion, données, création client)

**❌ Si le test échoue, vous verrez :**
- 🚨 **"Erreur de connexion Stripe"**
- 🔍 **Détails de l'erreur** pour diagnostiquer

### **3. Test des Données en Temps Réel**

#### **Étape 1 : Accéder à la page des données**
```
http://localhost:3000/stripe/live-data
```

#### **Étape 2 : Vérifier les données réelles**
- 📊 **Métriques** : Clients, paiements, revenus, taux de succès
- 👥 **Clients récents** : Liste des clients des 30 derniers jours
- 💳 **Paiements récents** : Liste des paiements des 30 derniers jours
- 🧾 **Factures récentes** : Liste des factures des 30 derniers jours

#### **Étape 3 : Naviguer entre les onglets**
- Cliquez sur les différents onglets pour voir toutes les données
- Utilisez le bouton "Actualiser" pour recharger les données

## 🔍 Diagnostic des Problèmes

### **Problème 1 : "STRIPE_SECRET_KEY manquante"**

**Cause :** Variable d'environnement non configurée

**Solution :**
1. Vérifiez que votre `.env.local` existe
2. Vérifiez que `STRIPE_SECRET_KEY` est définie
3. Redémarrez le serveur de développement

```bash
# Vérifier le fichier
cat .env.local | grep STRIPE_SECRET_KEY

# Redémarrer le serveur
npm run dev
```

### **Problème 2 : "Erreur de connexion Stripe"**

**Cause :** Clé Stripe invalide ou compte non configuré

**Solution :**
1. Vérifiez que votre clé commence par `sk_test_` (mode test)
2. Vérifiez que le compte Stripe est actif
3. Testez la clé dans le dashboard Stripe

### **Problème 3 : "Erreur base de données"**

**Cause :** Supabase non configuré ou migration non exécutée

**Solution :**
1. Vérifiez les variables Supabase
2. Exécutez la migration des transactions

```sql
-- Dans Supabase, exécuter :
-- supabase-migrations-transactions.sql
```

### **Problème 4 : "Aucune donnée trouvée"**

**Cause :** Compte Stripe vide ou filtres trop restrictifs

**Solution :**
1. Créez des données de test dans Stripe
2. Vérifiez que vous êtes en mode test
3. Attendez quelques minutes pour la synchronisation

## 🧪 Tests Avancés

### **Test 1 : Création d'un client de test**

```bash
# Via l'API Stripe CLI
stripe customers create --email="test@example.com" --name="Test Client"
```

### **Test 2 : Création d'un paiement de test**

```bash
# Via l'API Stripe CLI
stripe payment_intents create --amount=2000 --currency=eur --customer=cus_...
```

### **Test 3 : Test du webhook**

```bash
# Écouter les webhooks
stripe listen --forward-to localhost:3000/api/stripe/webhook-simple

# Dans un autre terminal, déclencher un événement
stripe trigger payment_intent.succeeded
```

## 📊 Interprétation des Résultats

### **Métriques de Connexion**

| Métrique | Valeur Attendre | Description |
|----------|----------------|-------------|
| **Connexion** | ✅ Réussi | API Stripe accessible |
| **Compte ID** | `acct_...` | ID de votre compte Stripe |
| **Pays** | `FR`, `US`, etc. | Pays du compte |
| **Paiements** | ✅ Activés | Paiements autorisés |
| **Virements** | ✅ Activés | Virements autorisés |

### **Métriques de Données**

| Métrique | Valeur Normale | Description |
|----------|----------------|-------------|
| **Clients** | 0+ | Nombre de clients récents |
| **Paiements** | 0+ | Nombre de paiements récents |
| **Revenus** | €0+ | Montant des revenus récents |
| **Taux de Succès** | 80%+ | Pourcentage de paiements réussis |

## 🎯 Checklist de Validation

### **✅ Configuration**
- [ ] Fichier `.env.local` créé
- [ ] `STRIPE_SECRET_KEY` configurée
- [ ] `STRIPE_WEBHOOK_SECRET` configurée
- [ ] Variables Supabase configurées

### **✅ Connexion**
- [ ] Page `/stripe/test-connection` accessible
- [ ] Test de connexion réussi
- [ ] Informations du compte affichées
- [ ] Tous les tests passent

### **✅ Données**
- [ ] Page `/stripe/live-data` accessible
- [ ] Données récupérées sans erreur
- [ ] Métriques affichées correctement
- [ ] Navigation entre onglets fonctionne

### **✅ Webhook (Optionnel)**
- [ ] Migration `stripe_transactions` exécutée
- [ ] Webhook configuré dans Stripe
- [ ] Test de webhook réussi

## 🚨 Dépannage Rapide

### **Erreur : "Cannot find module"**
```bash
# Réinstaller les dépendances
npm install
```

### **Erreur : "Environment variable not found"**
```bash
# Vérifier le fichier .env.local
ls -la .env.local
cat .env.local
```

### **Erreur : "Stripe API error"**
```bash
# Vérifier la clé dans le dashboard Stripe
# Tester avec curl
curl -u sk_test_...: https://api.stripe.com/v1/account
```

### **Erreur : "Supabase error"**
```bash
# Vérifier la connexion Supabase
# Exécuter la migration
```

## 🎉 Succès !

Si tous les tests passent, votre connexion Stripe est **100% fonctionnelle** ! 

Vous pouvez maintenant :
- ✅ Sauvegarder les transactions Stripe
- ✅ Récupérer les données en temps réel
- ✅ Utiliser le webhook pour les événements
- ✅ Développer des fonctionnalités avancées

---

**Besoin d'aide ?** Vérifiez les logs de la console pour plus de détails sur les erreurs.
