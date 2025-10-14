# 🔧 Guide de Résolution des Problèmes - Invoicera

## 🚨 Problèmes Courants et Solutions

### 1. 🔄 Boucle infinie dans "Paiements"

**Symptômes :**
- Le composant "Paiements" charge en continu
- Console remplie de requêtes répétées
- Performance dégradée

**Causes :**
- Dépendances incorrectes dans `useEffect`
- Client Supabase recréé à chaque render
- Fonctions dans les dépendances qui changent

**Solutions :**
```bash
# 1. Vérifier les logs de la console
# 2. Redémarrer l'application
npm run dev

# 3. Si le problème persiste, vérifier le hook usePayments
```

**Code corrigé :**
```tsx
// ❌ AVANT (boucle infinie)
useEffect(() => {
  fetchPayments();
}, [fetchPayments]); // fetchPayments change à chaque render

// ✅ APRÈS (pas de boucle)
useEffect(() => {
  fetchPayments();
}, []); // eslint-disable-line react-hooks/exhaustive-deps
```

### 2. 🔌 Erreur WebSocket "address already in use"

**Symptômes :**
```
Error: listen EADDRINUSE: address already in use ::1:3001
```

**Solutions :**
```bash
# 1. Trouver le processus qui utilise le port
netstat -ano | findstr :3001

# 2. Tuer le processus
taskkill /PID [PID] /F

# 3. Redémarrer le WebSocket
npm run websocket

# 4. Ou utiliser un port différent
WS_PORT=3002 npm run websocket
```

### 3. 🗄️ Erreur "Table 'payments' not found"

**Symptômes :**
```
Could not find the table 'public.payments' in the schema cache
```

**Solutions :**
1. **Exécuter le script SQL dans Supabase :**
   - Allez sur [supabase.com/dashboard](https://supabase.com/dashboard)
   - Ouvrez SQL Editor
   - Copiez le contenu de `scripts/create-payments-table.sql`
   - Exécutez le script

2. **Vérifier la création :**
   ```bash
   npm run test:supabase
   ```

### 4. 🔑 Erreurs de variables d'environnement

**Symptômes :**
- Erreurs de connexion Stripe/Supabase
- "Missing environment variable"

**Solutions :**
```bash
# 1. Vérifier le fichier .env.local
cat .env.local

# 2. Vérifier les variables requises
node -e "console.log(process.env.STRIPE_SECRET_KEY ? '✅ Stripe' : '❌ Stripe')"
node -e "console.log(process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Supabase' : '❌ Supabase')"

# 3. Redémarrer l'application après modification
npm run dev
```

### 5. 🐌 Performance lente

**Symptômes :**
- Interface qui se fige
- Chargement lent des données
- Console remplie de warnings

**Solutions :**
```bash
# 1. Vérifier les re-renders
# Ouvrir React DevTools > Profiler

# 2. Optimiser les requêtes
# Utiliser useMemo et useCallback

# 3. Limiter les données
# Utiliser pagination et limites
```

## 🧪 Tests de Diagnostic

### Test complet
```bash
npm run test:stripe
```

### Tests individuels
```bash
# Test Supabase uniquement
npm run test:supabase

# Test WebSocket uniquement
npm run test:websocket

# Test Stripe uniquement
npm run test:stripe
```

## 🔍 Logs et Debug

### Activer les logs détaillés
```bash
# Dans .env.local
DEBUG=true
NODE_ENV=development
```

### Vérifier les logs
```bash
# Logs de l'application
npm run dev

# Logs du WebSocket
npm run websocket

# Logs des tests
npm run test:stripe
```

## 🚀 Redémarrage Propre

### Séquence de redémarrage
```bash
# 1. Arrêter tous les processus
# Ctrl+C dans tous les terminaux

# 2. Nettoyer les ports
netstat -ano | findstr :3000
netstat -ano | findstr :3001
netstat -ano | findstr :3002

# 3. Redémarrer proprement
npm run dev:full
```

### Reset complet
```bash
# 1. Nettoyer node_modules
rm -rf node_modules
npm install

# 2. Nettoyer le cache Next.js
rm -rf .next

# 3. Redémarrer
npm run dev:full
```

## 📞 Support

### Informations à fournir
1. **Logs d'erreur** complets
2. **Version Node.js** : `node --version`
3. **Système d'exploitation**
4. **Variables d'environnement** (sans les clés secrètes)
5. **Étapes pour reproduire** le problème

### Commandes utiles
```bash
# Informations système
node --version
npm --version
npx next --version

# État des ports
netstat -an | findstr :3000
netstat -an | findstr :3001
netstat -an | findstr :3002

# Logs en temps réel
npm run dev 2>&1 | tee logs.txt
```
