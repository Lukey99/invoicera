# 🧾 Invoicera

**Application de gestion de facturation et livraisons** - Frontend moderne avec Next.js, TypeScript et Tailwind CSS.

## ✨ Fonctionnalités

- 📊 **Dashboard** avec KPIs et métriques
- 💰 **Gestion des factures Stripe** (liste et détails)
- 🚚 **Suivi des livraisons** avec statuts modifiables
- 👥 **Gestion des clients**
- 📦 **Catalogue de produits**
- ⚙️ **Paramètres** et configuration
- 🌙 **Mode sombre/clair**
- 📱 **Design responsive**

## 🚀 Technologies

- **Framework** : Next.js 15 (App Router)
- **Language** : TypeScript
- **Styling** : Tailwind CSS + shadcn/ui
- **State** : React Query + SWR
- **Forms** : React Hook Form + Zod
- **Testing** : Jest + React Testing Library + Playwright
- **Mocking** : MSW (Mock Service Worker)
- **CI/CD** : GitHub Actions

## 🛠️ Installation

```bash
# Cloner le projet
git clone <repository-url>
cd invoicera

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 📋 Scripts disponibles

```bash
# Développement
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run start        # Serveur de production

# Tests
npm run test         # Tests unitaires
npm run test:watch   # Tests en mode watch
npm run test:coverage # Tests avec couverture
npm run test:e2e     # Tests end-to-end
npm run test:all     # Tous les tests

# Qualité
npm run format       # Formater le code
npm run format:check # Vérifier le formatage
```

## 🏗️ Architecture

```
app/
├── (app)/           # Pages protégées
│   ├── dashboard/   # Tableau de bord
│   ├── stripe/      # Factures Stripe
│   ├── deliveries/  # Livraisons
│   ├── clients/     # Clients
│   ├── catalog/     # Catalogue
│   └── settings/    # Paramètres
├── (auth)/          # Pages d'authentification
└── components/      # Composants UI

lib/
├── monitoring/      # Monitoring et analytics
├── auth/           # Authentification mock
└── utils.ts        # Utilitaires

__tests__/          # Tests unitaires
tests/              # Tests E2E
```

## 🧪 Tests

### Tests unitaires

```bash
npm run test
```

### Tests E2E

```bash
npm run test:e2e
```

### Couverture de code

```bash
npm run test:coverage
```

## 🚀 Déploiement

Le projet est configuré pour se déployer automatiquement sur Vercel via GitHub Actions.

### Variables d'environnement

Créez un fichier `.env.local` :

```env
# Configuration Vercel (optionnel)
VERCEL_TOKEN=your_vercel_token
VERCEL_ORG_ID=your_org_id
VERCEL_PROJECT_ID=your_project_id
```

## 📊 Monitoring

L'application inclut un système de monitoring simple :

- **Analytics** : Suivi des événements utilisateur
- **Performance** : Mesure des temps de rendu
- **Erreurs** : Tracking des erreurs

## 🎨 Design System

### Couleurs (Règle 60/30/10)

- **60%** : Surfaces (blanc/gris)
- **30%** : Marque (bleu/vert)
- **10%** : Accent (orange/rouge)

### Composants

- **Cards** : KpiCard, EmptyState
- **Tables** : DataTable avec pagination
- **Forms** : React Hook Form + validation
- **Status** : StatusPill avec variants

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amazing-feature`)
3. Commit (`git commit -m 'Add amazing feature'`)
4. Push (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème, ouvrez une issue sur GitHub.
