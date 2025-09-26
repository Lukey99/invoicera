# Configuration Supabase

## 1. Variables d'environnement

Créez un fichier `.env.local` à la racine du projet avec les variables suivantes :

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=your_supabase_anon_key
```

## 2. Où trouver vos clés Supabase

1. Allez sur [supabase.com](https://supabase.com)
2. Connectez-vous à votre compte
3. Sélectionnez votre projet
4. Allez dans **Settings** > **API**
5. Copiez :
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Project API keys** > **anon public** → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY`

## 3. Test de la connexion

Une fois les variables configurées, vous pouvez tester la connexion avec :

```bash
npm run test:supabase
```

## 4. Structure de la base de données

Les tables suivantes seront créées automatiquement :

- `invoices` - Factures Stripe
- `deliveries` - Tickets de livraison
- `clients` - Clients
- `table_views` - Vues de table sauvegardées
