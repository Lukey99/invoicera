# 🔧 Guide de Dépannage - Variables d'Environnement Supabase

## Problème Identifié et Résolu

### **❌ Problème**
Incohérence dans les noms des variables d'environnement Supabase entre les fichiers.

**Variables utilisées :**
- `env.example` : `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `client.ts` : `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY` ❌
- `middleware.ts` : `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY` ❌
- `server.ts` : `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY` ❌

### **✅ Solution Appliquée**

#### **1. Standardisation des Noms de Variables**
Tous les fichiers utilisent maintenant :
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

#### **2. Fichiers Corrigés**
- ✅ `app/(app)/lib/supabase/client.ts`
- ✅ `lib/supabase/middleware.ts`
- ✅ `lib/supabase/server.ts`
- ✅ `lib/utils.ts` (ajout de `hasEnvVars`)

## 🔍 Vérification de la Configuration

### **1. Variables d'Environnement Requises**

Créez un fichier `.env.local` avec :

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### **2. Où Trouver les Clés Supabase**

1. **Connectez-vous à Supabase** : https://supabase.com
2. **Sélectionnez votre projet**
3. **Allez dans Settings > API**
4. **Copiez les valeurs :**
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY`

### **3. Test de la Configuration**

```typescript
// Test dans la console du navigateur
import { supabase } from '@/lib/supabase/client';

// Test de connexion
const testConnection = async () => {
  try {
    const { data, error } = await supabase.from('invoices').select('count').limit(1);
    if (error) {
      console.error('Erreur Supabase:', error);
    } else {
      console.log('✅ Connexion Supabase réussie');
    }
  } catch (err) {
    console.error('❌ Erreur de connexion:', err);
  }
};

testConnection();
```

## 🚨 Erreurs Courantes et Solutions

### **1. "Variables d'environnement Supabase manquantes"**

**Cause :** Variables non définies ou mal nommées

**Solution :**
```bash
# Vérifier que .env.local existe
ls -la .env.local

# Vérifier le contenu
cat .env.local | grep SUPABASE
```

### **2. "Invalid API key"**

**Cause :** Clé API incorrecte ou expirée

**Solution :**
1. Vérifier la clé dans Supabase Dashboard
2. Régénérer la clé si nécessaire
3. Redémarrer le serveur de développement

### **3. "Failed to fetch"**

**Cause :** URL Supabase incorrecte

**Solution :**
1. Vérifier l'URL dans Supabase Dashboard
2. S'assurer que l'URL commence par `https://`
3. Vérifier qu'il n'y a pas d'espaces dans `.env.local`

### **4. "CORS error"**

**Cause :** Configuration CORS dans Supabase

**Solution :**
1. Aller dans Supabase Dashboard > Settings > API
2. Ajouter votre domaine dans "Site URL"
3. Configurer les "Additional redirect URLs"

## 🔧 Commandes de Diagnostic

### **1. Vérifier les Variables d'Environnement**

```bash
# Vérifier que les variables sont chargées
node -e "console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)"
node -e "console.log(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)"
```

### **2. Test de Connexion**

```bash
# Démarrer le serveur de développement
npm run dev

# Ouvrir la console du navigateur et exécuter :
# testConnection()
```

### **3. Vérifier la Configuration Next.js**

```bash
# Vérifier que Next.js charge les variables
npm run build
```

## 📊 Structure des Variables

### **Variables Publiques (NEXT_PUBLIC_*)**
- Accessibles côté client
- Sécurisées pour l'exposition publique
- Utilisées dans les composants React

### **Variables Privées (sans NEXT_PUBLIC_)**
- Accessibles uniquement côté serveur
- Contiennent des clés sensibles
- Utilisées dans les API routes

### **Exemple de Configuration Complète**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 🎯 Bonnes Pratiques

### **1. Sécurité**
- ✅ Utiliser `.env.local` (ignoré par Git)
- ✅ Ne jamais commiter les clés API
- ✅ Utiliser des clés de test en développement
- ✅ Roter les clés régulièrement

### **2. Développement**
- ✅ Vérifier les variables au démarrage
- ✅ Utiliser des messages d'erreur clairs
- ✅ Tester la connexion régulièrement

### **3. Production**
- ✅ Configurer les variables dans le service d'hébergement
- ✅ Utiliser des clés de production
- ✅ Monitorer les erreurs de connexion

## 🔍 Debugging Avancé

### **1. Logs de Debug**

```typescript
// Dans client.ts
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...');
```

### **2. Test de Connectivité**

```typescript
// Test complet de connexion
const testSupabaseConnection = async () => {
  try {
    // Test 1: Connexion de base
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('Auth test:', authError ? '❌' : '✅');

    // Test 2: Accès à la base de données
    const { data, error: dbError } = await supabase.from('invoices').select('count').limit(1);
    console.log('DB test:', dbError ? '❌' : '✅');

    // Test 3: Storage (si utilisé)
    const { data: files, error: storageError } = await supabase.storage.from('avatars').list();
    console.log('Storage test:', storageError ? '❌' : '✅');

    return !authError && !dbError;
  } catch (error) {
    console.error('Test de connexion échoué:', error);
    return false;
  }
};
```

## 🎉 Résolution du Problème

**Avant :**
- ❌ Variables incohérentes entre les fichiers
- ❌ Erreurs de compilation
- ❌ Connexion Supabase échouée

**Après :**
- ✅ Variables standardisées
- ✅ Aucune erreur de compilation
- ✅ Connexion Supabase fonctionnelle
- ✅ Fonction `hasEnvVars` ajoutée

---

**🎯 Les variables d'environnement Supabase sont maintenant correctement configurées !**


