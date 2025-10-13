# 🔧 Guide de Dépannage - Problèmes SSR (Server-Side Rendering)

## Problème : Erreurs d'Hydratation avec les Hooks

### **❌ Problème Identifié**

Les hooks `usePageVisibility` et `useOnlineStatus` essayaient d'accéder aux APIs du navigateur (`document.hidden`, `navigator.onLine`) au moment de l'initialisation du state, mais ces APIs ne sont pas disponibles côté serveur.

**Erreurs typiques :**
```
ReferenceError: document is not defined
ReferenceError: navigator is not defined
Hydration mismatch error
```

### **✅ Solution Implémentée**

#### **1. Initialisation Conditionnelle du State**
```typescript
// Avant (❌ Erreur SSR)
const [state, setState] = useState({
  isVisible: !document.hidden, // document n'existe pas côté serveur
  isHidden: document.hidden,
});

// Après (✅ Compatible SSR)
const [state, setState] = useState(() => {
  if (typeof window === 'undefined') {
    return {
      isVisible: true, // Valeur par défaut côté serveur
      isHidden: false,
    };
  }
  
  return {
    isVisible: !document.hidden,
    isHidden: document.hidden,
  };
});
```

#### **2. Vérification dans useEffect**
```typescript
useEffect(() => {
  // Vérifier si on est côté client
  if (typeof window === 'undefined') return;
  
  // Code qui utilise les APIs du navigateur
  document.addEventListener('visibilitychange', handleVisibilityChange);
}, []);
```

#### **3. Vérification dans les Callbacks**
```typescript
const handleVisibilityChange = useCallback(() => {
  // Vérifier si on est côté client
  if (typeof window === 'undefined') return;
  
  const isVisible = !document.hidden;
  // ...
}, []);
```

## 🎯 Hooks Corrigés

### **1. usePageVisibility**
- ✅ **Initialisation SSR-safe** : Valeurs par défaut côté serveur
- ✅ **Vérifications** : `typeof window === 'undefined'`
- ✅ **Hydratation** : Pas de mismatch entre serveur et client

### **2. useOnlineStatus**
- ✅ **Initialisation SSR-safe** : Valeurs par défaut côté serveur
- ✅ **Vérifications** : `typeof window === 'undefined'`
- ✅ **Hydratation** : Pas de mismatch entre serveur et client

### **3. useUserActivity**
- ✅ **Déjà correct** : N'utilise pas d'APIs du navigateur dans l'initialisation

## 🔍 Diagnostic des Problèmes SSR

### **1. Erreurs d'Hydratation**
```javascript
// Erreur typique
Warning: Text content did not match. Server: "true" Client: "false"
```

**Solution :** Utiliser des valeurs par défaut identiques côté serveur et client.

### **2. APIs du Navigateur Non Disponibles**
```javascript
// Erreur typique
ReferenceError: document is not defined
ReferenceError: navigator is not defined
```

**Solution :** Vérifier `typeof window === 'undefined'` avant d'utiliser ces APIs.

### **3. Mismatch de State**
```javascript
// Problème
Server: { isVisible: true, isHidden: false }
Client: { isVisible: false, isHidden: true }
```

**Solution :** Initialiser avec les mêmes valeurs par défaut.

## 🧪 Tests et Vérification

### **1. Test de Build**
```bash
# Vérifier que le build fonctionne
npm run build

# Vérifier qu'il n'y a pas d'erreurs SSR
npm run start
```

### **2. Test d'Hydratation**
```bash
# Démarrer en mode production
npm run build && npm run start

# Ouvrir dans le navigateur et vérifier la console
# Aucune erreur d'hydratation ne devrait apparaître
```

### **3. Test des Hooks**
```typescript
// Tester que les hooks fonctionnent côté client
const { isVisible, isHidden } = usePageVisibility();
const { isOnline, isOffline } = useOnlineStatus();

console.log('Page visible:', isVisible);
console.log('En ligne:', isOnline);
```

## 📊 Valeurs par Défaut SSR

### **usePageVisibility**
```typescript
// Côté serveur
{
  isVisible: true,    // Assume que la page est visible
  isHidden: false,    // Assume que la page n'est pas masquée
  visibilityChangeCount: 0,
  lastVisibilityChange: new Date(),
}

// Côté client (après hydratation)
{
  isVisible: !document.hidden,  // Vraie valeur
  isHidden: document.hidden,    // Vraie valeur
  visibilityChangeCount: 0,
  lastVisibilityChange: new Date(),
}
```

### **useOnlineStatus**
```typescript
// Côté serveur
{
  isOnline: true,     // Assume que la connexion est active
  isOffline: false,   // Assume que la connexion n'est pas coupée
  lastOnlineChange: new Date(),
}

// Côté client (après hydratation)
{
  isOnline: navigator.onLine,   // Vraie valeur
  isOffline: !navigator.onLine, // Vraie valeur
  lastOnlineChange: new Date(),
}
```

## 🚀 Bonnes Pratiques SSR

### **1. Initialisation Lazy**
```typescript
// ✅ Bon
const [state, setState] = useState(() => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  return actualValue;
});

// ❌ Mauvais
const [state, setState] = useState(actualValue);
```

### **2. Vérifications dans useEffect**
```typescript
// ✅ Bon
useEffect(() => {
  if (typeof window === 'undefined') return;
  // Code qui utilise les APIs du navigateur
}, []);

// ❌ Mauvais
useEffect(() => {
  // Code qui utilise les APIs du navigateur
}, []);
```

### **3. Vérifications dans les Callbacks**
```typescript
// ✅ Bon
const handleEvent = useCallback(() => {
  if (typeof window === 'undefined') return;
  // Code qui utilise les APIs du navigateur
}, []);

// ❌ Mauvais
const handleEvent = useCallback(() => {
  // Code qui utilise les APIs du navigateur
}, []);
```

## 🔧 Commandes de Test

```bash
# Test de build
npm run build

# Test de production
npm run build && npm run start

# Test de développement
npm run dev

# Vérifier les erreurs
npm run build 2>&1 | grep -i "error\|warning"
```

## 📝 Notes Importantes

1. **Les APIs du navigateur ne sont pas disponibles côté serveur**
2. **L'hydratation doit être cohérente entre serveur et client**
3. **Utiliser des valeurs par défaut sensées côté serveur**
4. **Toujours vérifier `typeof window === 'undefined'`**
5. **Tester en mode production pour détecter les problèmes SSR**

## 🎯 Résolution des Problèmes

**Avant** :
- ❌ Erreurs `document is not defined`
- ❌ Erreurs `navigator is not defined`
- ❌ Erreurs d'hydratation
- ❌ Mismatch entre serveur et client

**Après** :
- ✅ Compatible SSR
- ✅ Hydratation cohérente
- ✅ Valeurs par défaut sensées
- ✅ Vérifications appropriées

---

**🎉 Les hooks sont maintenant compatibles SSR et prêts pour la production !**
