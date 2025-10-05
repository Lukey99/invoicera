# Guide d'Optimisation des Pages

Ce guide explique comment utiliser le système d'optimisation des pages pour obtenir le même comportement fluide que le dashboard sur toutes les pages de l'application.

## 🚀 Hook `usePageOptimization`

Le hook `usePageOptimization` fournit toutes les fonctionnalités d'optimisation nécessaires :

```typescript
import { usePageOptimization } from '../hooks/usePageOptimization';

const MyPage = () => {
  const { isLoading, error, hasError, retry, trackUserAction, trackPageView, performanceMetrics } =
    usePageOptimization('my-page', {
      enableAnalytics: true,
      enablePerformanceTracking: true,
      enableErrorTracking: true,
      loadingDelay: 800,
      preloadResources: ['/api/my-data'],
    });

  // Votre logique de page...
};
```

## 📊 Fonctionnalités Incluses

### 1. **États de Chargement**

- `isLoading`: Indique si la page est en cours de chargement
- `isInitialLoad`: Indique si c'est le premier chargement
- `loadingProgress`: Progression du chargement (0-100)

### 2. **Gestion d'Erreurs**

- `error`: Erreur actuelle
- `hasError`: Boolean indiquant s'il y a une erreur
- `retry`: Fonction pour réessayer le chargement

### 3. **Métriques de Performance**

- `pageLoadTime`: Temps de chargement de la page
- `renderCount`: Nombre de rendus
- `performanceMetrics`: Métriques détaillées

### 4. **Tracking et Analytics**

- `trackUserAction`: Enregistrer les actions utilisateur
- `trackPageView`: Enregistrer les vues de page

## 🎯 Utilisation dans les Composants

### Page Simple

```typescript
const MyPage = memo(() => {
  const { isLoading, error, hasError, retry, trackUserAction } = usePageOptimization('my-page');

  if (hasError) {
    return <ErrorState error={error} onRetry={retry} />;
  }

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div>
      <button onClick={() => trackUserAction('button_click', { page: 'my-page' })}>
        Mon Bouton
      </button>
    </div>
  );
});
```

### Page avec DataTable

```typescript
const MyDataPage = memo(() => {
  const { trackUserAction } = usePageOptimization('my-data-page');

  const handleSort = useCallback((key: string, direction: 'asc' | 'desc') => {
    // Logique de tri
    trackUserAction('sort_table', { column: key, direction, page: 'my-data-page' });
  }, [trackUserAction]);

  return (
    <DataTable
      onSort={handleSort}
      // ... autres props
    />
  );
});
```

## 🔧 Composant `OptimizedPageWrapper`

Pour une intégration encore plus simple :

```typescript
import OptimizedPageWrapper from '../components/OptimizedPageWrapper';

const MyPage = () => (
  <OptimizedPageWrapper
    pageName="my-page"
    preloadResources={['/api/data']}
    loadingDelay={600}
  >
    <div>Contenu de ma page</div>
  </OptimizedPageWrapper>
);
```

## 📈 Composant `OptimizedNavigation`

Navigation optimisée avec tracking automatique :

```typescript
import OptimizedNavigation from '../components/OptimizedNavigation';

const Sidebar = () => (
  <OptimizedNavigation className="space-y-2" />
);
```

## ⚡ Bonnes Pratiques

### 1. **Mémorisation des Callbacks**

```typescript
const handleAction = useCallback(() => {
  // Logique
  trackUserAction('action_name', { page: 'my-page' });
}, [trackUserAction]);
```

### 2. **Gestion des États de Chargement**

```typescript
if (isLoading) {
  return <LoadingSpinner message="Chargement..." />;
}
```

### 3. **Gestion des Erreurs**

```typescript
if (hasError) {
  return (
    <ErrorBoundary
      error={error}
      onRetry={retry}
      fallback={<ErrorFallback />}
    />
  );
}
```

### 4. **Tracking des Actions**

```typescript
// Recherche
const handleSearch = useCallback(
  (query: string) => {
    performSearch(query);
    trackUserAction('search', { query, page: 'my-page' });
  },
  [trackUserAction]
);

// Pagination
const handlePageChange = useCallback(
  (page: number) => {
    goToPage(page);
    trackUserAction('pagination', { page, pageName: 'my-page' });
  },
  [trackUserAction]
);
```

## 🎨 Personnalisation

### Délai de Chargement

```typescript
const { isLoading } = usePageOptimization('my-page', {
  loadingDelay: 500, // Plus rapide
});
```

### Préchargement de Ressources

```typescript
const { isLoading } = usePageOptimization('my-page', {
  preloadResources: ['/api/users', '/api/settings', '/api/notifications'],
});
```

### Désactiver le Monitoring

```typescript
const { isLoading } = usePageOptimization('my-page', {
  enableAnalytics: false,
  enablePerformanceTracking: false,
  enableErrorTracking: false,
});
```

## 📊 Métriques Disponibles

```typescript
const { performanceMetrics } = usePageOptimization('my-page');

console.log(performanceMetrics);
// {
//   loadTime: 1200,
//   renderTime: 45,
//   memoryUsage: 1024,
//   errorCount: 0
// }
```

## 🔍 Debug et Développement

En mode développement, les métriques sont automatiquement affichées dans la console et via le composant `GlobalPerformanceMonitor`.

## 📝 Exemple Complet

```typescript
'use client';
import { memo, useCallback } from 'react';
import { usePageOptimization } from '../hooks/usePageOptimization';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';

const MyOptimizedPage = memo(() => {
  const {
    isLoading,
    error,
    hasError,
    retry,
    trackUserAction
  } = usePageOptimization('my-page', {
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
    preloadResources: ['/api/my-data']
  });

  const handleAction = useCallback((action: string) => {
    trackUserAction(action, { page: 'my-page' });
  }, [trackUserAction]);

  if (hasError) {
    return (
      <PageLayout title="Erreur" description="Une erreur est survenue">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error?.message}</p>
          <button onClick={retry} className="btn-primary">
            Réessayer
          </button>
        </div>
      </PageLayout>
    );
  }

  if (isLoading) {
    return (
      <PageLayout title="Chargement" description="Chargement en cours...">
        <div className="text-center">
          <div className="spinner"></div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Ma Page" description="Description de ma page">
      <DataTable
        onSort={(key, direction) => handleAction(`sort_${key}_${direction}`)}
        onSearch={(query) => handleAction(`search_${query}`)}
        // ... autres props
      />
    </PageLayout>
  );
});

MyOptimizedPage.displayName = 'MyOptimizedPage';

export default MyOptimizedPage;
```

Ce système garantit que toutes vos pages ont le même comportement fluide et optimisé que le dashboard ! 🚀
