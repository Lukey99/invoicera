# 🧪 Tests du Système de Vues de Table

Ce document décrit la stratégie de tests complète pour le système de vues de table.

## 📋 Vue d'ensemble

Le système de vues de table est testé à trois niveaux :

- **Tests unitaires** : Composants et hooks individuels
- **Tests d'intégration** : Interactions entre composants
- **Tests E2E** : Flux utilisateur complets

## 🏗️ Structure des tests

```
__tests__/
├── components/
│   └── TableViewSelector.test.tsx     # Tests du sélecteur de vues
├── hooks/
│   ├── useTableViewManager.test.tsx   # Tests du gestionnaire de vues
│   └── useTableWithViews.test.tsx     # Tests du hook combiné
├── integration/
│   └── table-views.integration.test.tsx # Tests d'intégration
└── e2e/
    └── table-views.e2e.test.tsx       # Tests E2E
```

## 🧪 Tests unitaires

### TableViewSelector.test.tsx

**Objectif** : Tester le composant de sélection de vues

**Couverture** :

- ✅ Affichage du sélecteur de vues
- ✅ Ouverture/fermeture du dropdown
- ✅ Sélection de vues
- ✅ Création de nouvelles vues
- ✅ Duplication de vues
- ✅ Suppression de vues
- ✅ Définition de vues par défaut
- ✅ Gestion des états (chargement, erreur, vide)
- ✅ Validation des formulaires
- ✅ Interactions clavier et souris

**Exemples de tests** :

```typescript
it('affiche le nom de la vue actuelle', () => {
  render(<TableViewSelector {...defaultProps} />);
  expect(screen.getByText('Vue par défaut')).toBeInTheDocument();
});

it('ouvre le dropdown au clic', async () => {
  const user = userEvent.setup();
  render(<TableViewSelector {...defaultProps} />);

  await user.click(screen.getByRole('button'));
  expect(screen.getByText('Vues de table')).toBeInTheDocument();
});
```

### useTableViewManager.test.tsx

**Objectif** : Tester le hook de gestion des vues

**Couverture** :

- ✅ Initialisation du hook
- ✅ Chargement des vues
- ✅ Création de vues
- ✅ Mise à jour de vues
- ✅ Suppression de vues
- ✅ Duplication de vues
- ✅ Définition de vues par défaut
- ✅ Gestion des erreurs
- ✅ Synchronisation des configurations

**Exemples de tests** :

```typescript
it('crée une nouvelle vue', async () => {
  const { result } = renderHook(() => useTableViewManager({...}));

  await act(async () => {
    await result.current.createView('Nouvelle vue', 'Description');
  });

  expect(mockOnSaveView).toHaveBeenCalled();
  expect(result.current.views).toHaveLength(3);
});
```

### useTableWithViews.test.tsx

**Objectif** : Tester le hook combiné

**Couverture** :

- ✅ Intégration avec useTableData
- ✅ Application des vues
- ✅ Synchronisation des configurations
- ✅ Gestion des filtres
- ✅ Gestion de la recherche
- ✅ Gestion du tri
- ✅ Gestion de la pagination
- ✅ Gestion des erreurs

**Exemples de tests** :

```typescript
it('applique une vue et filtre les données', async () => {
  const { result } = renderHook(() => useTableWithViews({...}));

  act(() => {
    result.current.loadView(mockViews[1]);
  });

  expect(result.current.data).toHaveLength(2);
  expect(result.current.data.every(item => item.status === 'active')).toBe(true);
});
```

## 🔗 Tests d'intégration

### table-views.integration.test.tsx

**Objectif** : Tester l'intégration complète du système

**Couverture** :

- ✅ Intégration avec les pages existantes
- ✅ Interactions entre composants
- ✅ Gestion des états globaux
- ✅ Persistance des données
- ✅ Gestion des erreurs
- ✅ Performance

**Exemples de tests** :

```typescript
it('affiche la page des livraisons avec le système de vues', () => {
  render(<DeliveriesPage />);

  expect(screen.getByText('Livraisons')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Vues/ })).toBeInTheDocument();
  expect(screen.getByText('LIV-2025-00001')).toBeInTheDocument();
});
```

## 🎭 Tests E2E

### table-views.e2e.test.tsx

**Objectif** : Tester les flux utilisateur complets

**Couverture** :

- ✅ Navigation dans l'interface
- ✅ Création de vues
- ✅ Sélection de vues
- ✅ Modification de vues
- ✅ Suppression de vues
- ✅ Gestion des erreurs
- ✅ Responsive design
- ✅ Accessibilité

**Exemples de tests** :

```typescript
test('crée une nouvelle vue', async ({ page }) => {
  await page.goto('/demo-table-views');

  await page.getByRole('button', { name: /Vues/ }).click();
  await page.getByText('+ Nouvelle vue').click();

  await page.getByPlaceholder('Ma vue personnalisée').fill('Ma vue test');
  await page.getByRole('button', { name: 'Sauvegarder' }).click();

  await expect(page.getByRole('button', { name: /Ma vue test/ })).toBeVisible();
});
```

## 🚀 Exécution des tests

### Script automatisé

```bash
# Exécuter tous les tests
./scripts/test-table-views.sh

# Ou manuellement
npm test -- __tests__/components/TableViewSelector.test.tsx
npm test -- __tests__/hooks/useTableViewManager.test.tsx
npm test -- __tests__/hooks/useTableWithViews.test.tsx
npm test -- __tests__/integration/table-views.integration.test.tsx
npm run test:e2e -- __tests__/e2e/table-views.e2e.test.tsx
```

### Tests individuels

```bash
# Tests unitaires
npm test -- --testPathPattern="TableViewSelector"
npm test -- --testPathPattern="useTableViewManager"
npm test -- --testPathPattern="useTableWithViews"

# Tests d'intégration
npm test -- --testPathPattern="table-views.integration"

# Tests E2E
npm run test:e2e -- --grep="Système de vues de table"
```

### Tests avec couverture

```bash
# Couverture complète
npm run test:coverage -- __tests__/components/TableViewSelector.test.tsx __tests__/hooks/useTableViewManager.test.tsx __tests__/hooks/useTableWithViews.test.tsx __tests__/integration/table-views.integration.test.tsx

# Couverture spécifique
npm run test:coverage -- --testPathPattern="TableViewSelector"
```

## 📊 Métriques de qualité

### Couverture de code

- **Composants** : > 95%
- **Hooks** : > 90%
- **Intégration** : > 85%
- **E2E** : > 80%

### Performance

- **Temps de rendu** : < 100ms
- **Temps de chargement** : < 500ms
- **Temps de sauvegarde** : < 1s
- **Temps de recherche** : < 200ms

### Accessibilité

- **WCAG 2.1 AA** : Conformité complète
- **Navigation clavier** : Support complet
- **Lecteurs d'écran** : Compatible
- **Contraste** : Ratio > 4.5:1

## 🐛 Gestion des bugs

### Types de bugs testés

1. **Bugs de rendu** : Affichage incorrect des composants
2. **Bugs de logique** : Erreurs dans les hooks
3. **Bugs d'intégration** : Problèmes entre composants
4. **Bugs E2E** : Problèmes de flux utilisateur
5. **Bugs de performance** : Lenteurs et blocages
6. **Bugs d'accessibilité** : Problèmes d'utilisation

### Processus de correction

1. **Reproduction** : Créer un test qui reproduit le bug
2. **Correction** : Implémenter la correction
3. **Validation** : Vérifier que le test passe
4. **Régression** : S'assurer qu'aucun autre test ne casse

## 🔧 Configuration des tests

### Jest

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.{js,jsx,ts,tsx}', '**/?(*.)+(spec|test).{js,jsx,ts,tsx}'],
  collectCoverageFrom: [
    'app/(app)/components/**/*.{ts,tsx}',
    'app/(app)/hooks/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
};
```

### Playwright

```javascript
// playwright.config.ts
export default defineConfig({
  testDir: './__tests__/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
});
```

## 📈 Amélioration continue

### Métriques à surveiller

1. **Taux de réussite** : > 95%
2. **Temps d'exécution** : < 5 minutes
3. **Couverture de code** : > 90%
4. **Bugs détectés** : < 5 par sprint

### Actions d'amélioration

1. **Ajout de tests** : Nouveaux cas de test
2. **Optimisation** : Amélioration des performances
3. **Refactoring** : Simplification du code
4. **Documentation** : Mise à jour des docs

## 🎯 Bonnes pratiques

### Écriture de tests

1. **Nommage clair** : Descriptions explicites
2. **Arrange-Act-Assert** : Structure claire
3. **Tests isolés** : Indépendance entre tests
4. **Mocks appropriés** : Simulation réaliste
5. **Assertions précises** : Vérifications exactes

### Maintenance

1. **Mise à jour régulière** : Synchronisation avec le code
2. **Refactoring** : Amélioration continue
3. **Documentation** : Mise à jour des commentaires
4. **Performance** : Optimisation des temps d'exécution

## 🚨 Alertes et monitoring

### Alertes automatiques

- **Échec de tests** : Notification immédiate
- **Baisse de couverture** : Alerte si < 90%
- **Performance dégradée** : Alerte si > 5 minutes
- **Bugs critiques** : Escalade automatique

### Tableaux de bord

- **Statut des tests** : Vue d'ensemble
- **Couverture de code** : Évolution dans le temps
- **Performance** : Métriques de vitesse
- **Bugs** : Suivi des corrections

---

## 📚 Ressources

- [Documentation Jest](https://jestjs.io/docs/getting-started)
- [Documentation Playwright](https://playwright.dev/docs/intro)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Guide d'accessibilité](https://www.w3.org/WAI/WCAG21/quickref/)

---

_Dernière mise à jour : Janvier 2025_
