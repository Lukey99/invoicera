# 🚀 Configuration Complète Supabase pour Invoicera

## 📋 Étapes de Configuration

### 1. Créer un Projet Supabase

1. Allez sur [supabase.com](https://supabase.com)
2. Cliquez sur "New Project"
3. Choisissez votre organisation
4. Donnez un nom à votre projet (ex: "invoicera")
5. Créez un mot de passe fort pour la base de données
6. Choisissez une région proche de vous
7. Cliquez sur "Create new project"

### 2. Récupérer les Clés API

1. Une fois le projet créé, allez dans **Settings** > **API**
2. Copiez les valeurs suivantes :
   - **Project URL** (ex: `https://abcdefghijklmnop.supabase.co`)
   - **Project API keys** > **anon public** (ex: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### 3. Configurer les Variables d'Environnement

Créez un fichier `.env.local` à la racine du projet :

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Initialiser la Base de Données

1. Allez dans l'éditeur SQL de Supabase (onglet "SQL Editor")
2. Copiez le contenu du fichier `scripts/init-database.sql`
3. Collez-le dans l'éditeur SQL
4. Cliquez sur "Run" pour exécuter le script

### 5. Tester la Connexion

```bash
# Tester la connexion Supabase
npm run test:supabase

# Lancer l'application
npm run dev
```

## 🗄️ Structure de la Base de Données

### Tables Créées

- **`invoices`** - Factures Stripe
- **`deliveries`** - Tickets de livraison
- **`clients`** - Clients
- **`table_views`** - Vues de table sauvegardées

### Sécurité (RLS)

- **Row Level Security** activé sur toutes les tables
- Les utilisateurs ne peuvent voir que leurs propres données
- Les clients sont publics (tous les utilisateurs peuvent les voir)

## 🔧 Fonctionnalités Disponibles

### Services Supabase

- `SupabaseService` - Classe principale pour interagir avec la DB
- Méthodes CRUD pour toutes les tables
- Gestion des erreurs intégrée
- Types TypeScript complets

### Hooks React

- `useSupabase()` - Statut de connexion
- `useSupabaseClient()` - Client Supabase

### Composants UI

- `SupabaseStatus` - Indicateur de connexion
- Affiché en bas à droite du dashboard

## 🚨 Dépannage

### Erreur "Variables d'environnement manquantes"

- Vérifiez que le fichier `.env.local` existe
- Vérifiez que les variables sont correctement nommées

### Erreur "Impossible de se connecter à Supabase"

- Vérifiez que vos clés API sont correctes
- Vérifiez que votre projet Supabase est actif
- Vérifiez votre connexion internet

### Erreur "Table doesn't exist"

- Exécutez le script `init-database.sql` dans l'éditeur SQL
- Vérifiez que le script s'est exécuté sans erreur

## 📊 Données de Test

Le script d'initialisation inclut des données de test :

- 3 factures (2 payées, 1 en attente)
- 3 livraisons (1 en cours, 1 livrée, 1 en attente)
- 3 clients (boutiques mode)

## 🔄 Prochaines Étapes

1. **Authentification** - Configurer l'auth Supabase
2. **API Routes** - Créer les endpoints Next.js
3. **Synchronisation** - Connecter les données mockées à Supabase
4. **Webhooks** - Intégrer Stripe pour la synchronisation automatique

## 📝 Notes Importantes

- Les montants sont stockés en centimes (ex: 125000 = 1250€)
- Les timestamps utilisent le format ISO 8601
- RLS est activé par défaut pour la sécurité
- Les triggers mettent à jour automatiquement `updated_at`
