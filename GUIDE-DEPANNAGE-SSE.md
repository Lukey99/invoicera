# 🔧 Guide de Dépannage - Server-Sent Events (SSE)

## Problèmes Identifiés et Corrections

### **❌ Problèmes Originaux**

1. **Gestion des erreurs insuffisante** : Pas de try/catch dans les fonctions d'envoi
2. **Nettoyage des intervalles** : Les `setInterval` n'étaient pas correctement nettoyés
3. **Gestion des connexions fermées** : Pas de vérification si la connexion était fermée
4. **Pas de timeout** : Les connexions pouvaient rester ouvertes indéfiniment
5. **Pas de reconnexion automatique** : En cas d'erreur, pas de tentative de reconnexion

### **✅ Corrections Implémentées**

#### **1. Gestion Robuste des Erreurs**
```typescript
// Avant
const sendData = (data: any) => {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  controller.enqueue(new TextEncoder().encode(message));
};

// Après
const sendData = (data: any) => {
  if (isClosed) return;
  try {
    const message = `data: ${JSON.stringify(data)}\n\n`;
    controller.enqueue(new TextEncoder().encode(message));
  } catch (error) {
    console.error('Erreur envoi données SSE:', error);
  }
};
```

#### **2. Nettoyage Correct des Intervalles**
```typescript
// Variables pour tracker les intervalles
let isClosed = false;
let pingInterval: NodeJS.Timeout | null = null;
let updateInterval: NodeJS.Timeout | null = null;

// Nettoyage sécurisé
const cleanup = () => {
  if (isClosed) return;
  isClosed = true;
  
  if (pingInterval) {
    clearInterval(pingInterval);
    pingInterval = null;
  }
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
  }
  
  try {
    controller.close();
  } catch (error) {
    console.error('Erreur fermeture SSE:', error);
  }
};
```

#### **3. Vérification de l'État de Connexion**
```typescript
// Vérifier si la connexion est fermée avant chaque opération
if (isClosed) return;

// Dans les intervalles
pingInterval = setInterval(() => {
  if (!isClosed) {
    sendEvent('ping', { timestamp: new Date().toISOString() });
  }
}, 30000);
```

#### **4. Timeout Automatique**
```typescript
// Nettoyage automatique après 5 minutes
const timeoutId = setTimeout(() => {
  console.log('SSE: Timeout de 5 minutes atteint, fermeture de la connexion');
  cleanup();
}, 5 * 60 * 1000);
```

#### **5. Gestion des Erreurs dans les Intervalles**
```typescript
updateInterval = setInterval(async () => {
  if (isClosed) return;
  
  try {
    const data = await fetchRecentPayments();
    if (data && !isClosed) {
      sendEvent('payment_update', data);
    }
  } catch (error) {
    console.error('Erreur mise à jour SSE:', error);
    if (!isClosed) {
      sendEvent('error', { message: 'Erreur mise à jour données' });
    }
  }
}, 10000);
```

## 🧪 Tests et Vérification

### **1. Page de Test SSE**
Nouvelle page `/stripe/test-sse` pour tester les SSE :

- ✅ **Connexion/Déconnexion** : Boutons pour contrôler la connexion
- ✅ **Messages en temps réel** : Affichage des messages reçus
- ✅ **Types d'événements** : Différenciation visuelle des types
- ✅ **Auto-scroll** : Option pour suivre les nouveaux messages
- ✅ **Gestion d'erreurs** : Affichage des erreurs de connexion

### **2. Hook useServerSentEvents**
Nouveau hook pour gérer les SSE côté client :

```typescript
const {
  isConnected,
  isConnecting,
  error,
  lastMessage,
  messageCount,
  connect,
  disconnect,
  reconnect,
} = useServerSentEvents({
  url: '/api/stripe/sse',
  events: ['initial_data', 'payment_update', 'ping', 'error'],
  autoConnect: true,
  reconnectInterval: 3000,
  maxReconnectAttempts: 5,
});
```

### **3. Fonctionnalités du Hook**
- ✅ **Connexion automatique** : Se connecte au montage
- ✅ **Reconnexion automatique** : En cas d'erreur
- ✅ **Gestion des événements** : Écoute des événements spécifiques
- ✅ **Nettoyage automatique** : À la fermeture du composant
- ✅ **État de connexion** : Tracking de l'état en temps réel

## 🔍 Diagnostic des Problèmes

### **1. Vérifier la Console**
Ouvrir les DevTools (F12) et regarder les logs :

```javascript
// Logs attendus
🔗 SSE: Connexion établie
🔄 SSE: Tentative de reconnexion 1/5
SSE: Timeout de 5 minutes atteint, fermeture de la connexion
```

### **2. Tester l'Endpoint Directement**
```bash
# Test avec curl
curl -H "Accept: text/event-stream" http://localhost:3000/api/stripe/sse

# Test avec wget
wget --header="Accept: text/event-stream" http://localhost:3000/api/stripe/sse
```

### **3. Vérifier les Headers**
L'endpoint vérifie le header `Accept` :

```typescript
const acceptHeader = request.headers.get('accept');
if (!acceptHeader?.includes('text/event-stream')) {
  return new Response('Bad Request', { status: 400 });
}
```

### **4. Vérifier les Variables d'Environnement**
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_SUPABASE_URL=https://...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

## 🚀 Utilisation

### **1. Test de Base**
```
http://localhost:3000/stripe/test-sse
```

### **2. Intégration dans useSmartPayments**
```typescript
// Dans useSmartPayments.tsx
const sse = useServerSentEvents({
  url: '/api/stripe/sse',
  events: ['payment_update'],
  autoConnect: enableRealtime && isActive && isVisible,
});

// Écouter les mises à jour
useEffect(() => {
  if (sse.lastMessage?.type === 'payment_update') {
    setState(prev => ({
      ...prev,
      data: sse.lastMessage.data.payments,
      lastUpdate: new Date(),
    }));
  }
}, [sse.lastMessage]);
```

### **3. Gestion des Erreurs**
```typescript
if (sse.error) {
  console.error('Erreur SSE:', sse.error);
  // Fallback vers le polling
  startPolling();
}
```

## 📊 Types d'Événements

### **1. Événements Envoyés**
- **`initial_data`** : Données initiales au moment de la connexion
- **`payment_update`** : Mise à jour des paiements (toutes les 10s)
- **`ping`** : Ping pour maintenir la connexion (toutes les 30s)
- **`error`** : Message d'erreur

### **2. Format des Messages**
```json
{
  "type": "payment_update",
  "data": {
    "payments": [...],
    "invoices": [...],
    "customers": [...],
    "subscriptions": [...],
    "products": [...],
    "transactions": [...],
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

## 🔧 Commandes de Test

```bash
# Démarrer le serveur
npm run dev

# Test de l'endpoint SSE
curl -H "Accept: text/event-stream" http://localhost:3000/api/stripe/sse

# Test avec des paramètres
curl -H "Accept: text/event-stream" "http://localhost:3000/api/stripe/sse?limit=5"
```

## 📝 Notes Importantes

1. **Les SSE nécessitent un header `Accept: text/event-stream`**
2. **Les connexions se ferment automatiquement après 5 minutes**
3. **La reconnexion automatique est limitée à 5 tentatives**
4. **Les intervalles sont nettoyés correctement à la fermeture**
5. **Les erreurs sont gérées et loggées**

## 🎯 Résolution des Problèmes

**Avant** :
- ❌ Erreurs dans la console
- ❌ Connexions qui ne se ferment pas
- ❌ Intervalles qui continuent après fermeture
- ❌ Pas de gestion d'erreurs

**Après** :
- ✅ Gestion robuste des erreurs
- ✅ Nettoyage correct des ressources
- ✅ Timeout automatique
- ✅ Reconnexion automatique
- ✅ Page de test dédiée

---

**🎉 Les Server-Sent Events sont maintenant robustes et prêts pour la production !**
