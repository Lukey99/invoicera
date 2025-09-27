# 🚀 Tests de Performance Automatisés

Ce dossier contient tous les tests de performance automatisés pour l'application Invoicera.

## 📁 Structure

```
__tests__/performance/
├── README.md                           # Documentation
├── performance.config.js               # Configuration des tests
├── performance-test-runner.js          # Script d'exécution
├── performance-test-utils.ts           # Utilitaires de test
├── components-performance.test.tsx     # Tests des composants
├── pages-performance.test.tsx          # Tests des pages
├── integration-performance.test.tsx    # Tests d'intégration
└── reports/                           # Rapports générés
    ├── performance-report.json
    └── performance-history.json
```

## 🎯 Objectifs

Les tests de performance automatisés permettent de :

- **Détecter les régressions** de performance
- **Maintenir la qualité** des performances
- **Comparer les versions** entre elles
- **Identifier les goulots d'étranglement**
- **Valider les optimisations**

## 🧪 Types de Tests

### 1. Tests de Composants

Testent les performances individuelles des composants :

```bash
npm run test:performance:components
```

**Composants testés :**

- KpiCard, StatusPill, EmptyState (simples)
- DataTable, Toolbar, Select (moyens)
- PageLayout, VirtualList, Modal (complexes)

### 2. Tests de Pages

Testent les performances des pages complètes :

```bash
npm run test:performance:pages
```

**Pages testées :**

- Dashboard, Clients, Invoices
- Deliveries, Settings

### 3. Tests d'Intégration

Testent les interactions et l'intégration :

```bash
npm run test:performance:integration
```

**Scénarios testés :**

- PageLayout avec DataTable
- Interactions utilisateur (recherche, tri, pagination)
- Composants modaux
- VirtualList avec scroll

## 📊 Métriques Mesurées

### Temps de Rendu

- **Composants simples :** < 50ms
- **Composants moyens :** < 100ms
- **Composants complexes :** < 200ms
- **Pages :** < 300ms
- **Intégration :** < 400ms

### Utilisation Mémoire

- **Composants :** < 10MB
- **Pages :** < 50MB
- **Intégration :** < 100MB

### Complexité DOM

- **Composants simples :** < 20 nœuds
- **Composants moyens :** < 100 nœuds
- **Composants complexes :** < 500 nœuds
- **Pages :** < 800 nœuds
- **Intégration :** < 1000 nœuds

### Gestionnaires d'Événements

- **Composants simples :** < 5
- **Composants moyens :** < 20
- **Composants complexes :** < 40
- **Pages :** < 60
- **Intégration :** < 80

## 🚀 Utilisation

### Exécution Rapide

```bash
# Tous les tests de performance
npm run test:performance

# Tests spécifiques
npm run test:performance:components
npm run test:performance:pages
npm run test:performance:integration

# Rapport complet
npm run test:performance:report
```

### Exécution en Mode Watch

```bash
# Surveiller les changements
npm run test:performance -- --watch
```

### Exécution avec Couverture

```bash
# Tests avec métriques détaillées
npm run test:performance -- --coverage
```

## ⚙️ Configuration

### Seuils de Performance

Modifiez `performance.config.js` pour ajuster les seuils :

```javascript
thresholds: {
  simple: {
    maxRenderTime: 50,    // 50ms max
    maxDomNodes: 20,      // 20 nœuds max
    maxComponentCount: 10, // 10 composants max
    maxEventHandlers: 5,   // 5 gestionnaires max
  },
  // ...
}
```

### Configuration des Composants

```javascript
componentConfigs: {
  'DataTable': {
    threshold: 'medium',
    benchmarkIterations: 5,
    dataSizes: [10, 50, 100, 500],
  },
  // ...
}
```

## 📈 Rapports

### Rapport Console

```bash
npm run test:performance:report
```

Affiche :

- ✅/❌ Statut des tests
- ⏱️ Temps d'exécution
- 📊 Métriques détaillées
- 📈 Résumé global

### Rapport JSON

Généré automatiquement dans `reports/performance-report.json` :

```json
{
  "timestamp": "2025-01-27T10:00:00.000Z",
  "results": [...],
  "summary": {
    "totalTests": 50,
    "totalPassed": 48,
    "totalFailed": 2,
    "totalDuration": 15000
  }
}
```

### Historique des Performances

Sauvegardé dans `reports/performance-history.json` pour :

- Suivre l'évolution des performances
- Détecter les régressions
- Comparer les versions

## 🔧 Développement

### Ajouter un Nouveau Test

1. **Créer le test :**

```typescript
it('MonComposant - Performance de rendu', async () => {
  const { container } = render(<MonComposant />);

  const result = await PerformanceTestUtils.measureComponentPerformance(
    () => render(<MonComposant />),
    container,
    { maxRenderTime: 100, maxDomNodes: 50 }
  );

  expect(result.passed).toBe(true);
});
```

2. **Ajouter la configuration :**

```javascript
// performance.config.js
componentConfigs: {
  'MonComposant': {
    threshold: 'medium',
    benchmarkIterations: 5,
  },
}
```

### Ajouter une Nouvelle Métrique

1. **Étendre PerformanceTestUtils :**

```typescript
static measureCustomMetric(container: HTMLElement): number {
  // Votre logique de mesure
  return value;
}
```

2. **L'utiliser dans les tests :**

```typescript
const customMetric = PerformanceTestUtils.measureCustomMetric(container);
expect(customMetric).toBeLessThan(threshold);
```

## 🚨 Alertes et Monitoring

### Seuils d'Alerte

- **Warning :** 80% du seuil max
- **Critical :** 120% du seuil max

### Intégration CI/CD

```yaml
# .github/workflows/performance.yml
- name: Run Performance Tests
  run: npm run test:performance:report
```

## 📚 Bonnes Pratiques

### 1. Tests Réguliers

- Exécuter les tests à chaque PR
- Surveiller l'évolution des métriques
- Alerter en cas de régression

### 2. Seuils Appropriés

- Ajuster selon le contexte
- Considérer les données de test
- Prendre en compte l'environnement

### 3. Données Réalistes

- Utiliser des données proches de la production
- Tester avec différentes tailles de données
- Simuler les interactions utilisateur

### 4. Maintenance

- Mettre à jour les seuils régulièrement
- Ajouter de nouveaux tests
- Optimiser les tests lents

## 🐛 Dépannage

### Tests Lents

```bash
# Exécuter avec timeout plus long
npm run test:performance -- --testTimeout=10000
```

### Mémoire Insuffisante

```bash
# Augmenter la mémoire Node.js
NODE_OPTIONS="--max-old-space-size=4096" npm run test:performance
```

### Tests Instables

```bash
# Exécuter plusieurs fois
for i in {1..5}; do npm run test:performance; done
```

## 📞 Support

En cas de problème :

1. Vérifier les logs de test
2. Consulter la configuration
3. Tester avec des seuils plus élevés
4. Créer une issue avec les détails

---

**Dernière mise à jour :** Janvier 2025
