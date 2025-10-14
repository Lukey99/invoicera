# 🚀 Guide de Démarrage Rapide - Invoicera

## ⚡ Démarrage en 3 étapes

### 1. 📋 Prérequis
- Node.js installé
- Compte Supabase configuré
- Clés Stripe configurées

### 2. 🔧 Configuration

#### Variables d'environnement (.env.local)
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# WebSocket
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

#### Base de données Supabase
1. Allez sur [supabase.com/dashboard](https://supabase.com/dashboard)
2. Ouvrez SQL Editor
3. Exécutez le contenu de `scripts/create-payments-table.sql`

### 3. 🏃‍♂️ Démarrage

#### Option A : Démarrage complet (recommandé)
```bash
npm run dev:full
```
Lance automatiquement :
- ✅ Serveur WebSocket (port 3001)
- ✅ Application Next.js (port 3000)

#### Option B : Démarrage manuel
```bash
# Terminal 1 - WebSocket
npm run websocket

# Terminal 2 - Next.js
npm run dev
```

## 🧪 Tests

### Tester l'intégration complète
```bash
npm run test:stripe
```

### Tester uniquement Supabase
```bash
npm run test:supabase
```

### Tester uniquement WebSocket
```bash
npm run test:websocket
```

## 🌐 URLs

- **Application** : http://localhost:3000
- **WebSocket** : ws://localhost:3001
- **Dashboard** : http://localhost:3000/dashboard

## 🔍 Vérification

### ✅ Checklist de démarrage
- [ ] Variables d'environnement configurées
- [ ] Table `payments` créée dans Supabase
- [ ] Serveur WebSocket démarré
- [ ] Application Next.js accessible
- [ ] Tests Stripe passent

### 🐛 Dépannage

#### Erreur WebSocket
```bash
# Vérifier que le port 3001 est libre
netstat -an | findstr :3001

# Redémarrer le WebSocket
npm run websocket
```

#### Erreur Supabase
```bash
# Tester la connexion
npm run test:supabase

# Vérifier les variables d'environnement
echo $NEXT_PUBLIC_SUPABASE_URL
```

#### Erreur Stripe
```bash
# Tester Stripe
npm run test:stripe

# Vérifier les clés dans .env.local
```

## 📚 Documentation

- [Guide Stripe complet](STRIPE_INTEGRATION.md)
- [Documentation API](docs/)
- [Tests de performance](__tests__/performance/)

## 🆘 Support

En cas de problème :
1. Vérifiez les logs dans la console
2. Exécutez les tests de diagnostic
3. Vérifiez la configuration des services externes
