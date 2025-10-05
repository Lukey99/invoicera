'use client';
import { useState, useMemo, memo, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';
import { Pagination, MetricsGrid } from '../components';
import { usePageOptimization } from '../hooks/usePageOptimization';

// Types pour le catalogue
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive' | 'draft';
  createdAt: string;
  updatedAt: string;
  image?: string;
  description?: string;
  sku: string;
  brand: string;
  season: string;
  color: string;
  size: string;
}

const CatalogPage = memo(() => {
  // Hook d'optimisation de page
  const {
    isLoading: pageLoading,
    error: pageError,
    hasError,
    retry,
    trackUserAction,
    trackPageView,
    performanceMetrics,
  } = usePageOptimization({
    pageName: 'catalog',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 800,
    preloadResources: ['/api/products', '/api/categories'],
  });

  // Données mockées pour le catalogue
  const products: Product[] = useMemo(
    () => [
      {
        id: '1',
        name: 'Robe Élégante Noir',
        category: 'Robes',
        price: 299.99,
        stock: 15,
        status: 'active',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        sku: 'ROB-001',
        brand: 'Mode Paris',
        season: 'Printemps',
        color: 'Noir',
        size: 'M',
        description: 'Robe élégante en soie noire',
      },
      {
        id: '2',
        name: 'Blazer Classique Bleu',
        category: 'Blazers',
        price: 450.0,
        stock: 8,
        status: 'active',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-18',
        sku: 'BLA-002',
        brand: 'Mode Paris',
        season: 'Printemps',
        color: 'Bleu',
        size: 'L',
        description: 'Blazer classique en laine bleue',
      },
      {
        id: '3',
        name: 'Pantalon Taille Haute',
        category: 'Pantalons',
        price: 199.99,
        stock: 0,
        status: 'inactive',
        createdAt: '2024-01-05',
        updatedAt: '2024-01-15',
        sku: 'PAN-003',
        brand: 'Mode Paris',
        season: 'Printemps',
        color: 'Beige',
        size: 'S',
        description: 'Pantalon taille haute en coton',
      },
    ],
    []
  );

  // Métriques du catalogue
  const catalogMetrics = useMemo(
    () => [
      {
        title: 'Total produits',
        value: products.length,
        change: { value: 12, type: 'increase' as const, period: 'ce mois' },
        icon: '👗',
        color: 'blue' as const,
        trend: { value: 12, direction: 'up' as const },
        description: 'Produits en catalogue',
      },
      {
        title: 'Produits actifs',
        value: products.filter(p => p.status === 'active').length,
        change: { value: 8, type: 'increase' as const, period: 'ce mois' },
        icon: '✅',
        color: 'green' as const,
        trend: { value: 8, direction: 'up' as const },
        description: 'Produits disponibles',
      },
      {
        title: 'Stock total',
        value: products.reduce((sum, p) => sum + p.stock, 0),
        change: { value: 5, type: 'increase' as const, period: 'ce mois' },
        icon: '📦',
        color: 'orange' as const,
        trend: { value: 5, direction: 'up' as const },
        description: 'Unités en stock',
      },
      {
        title: 'Valeur stock',
        value: products.reduce((sum, p) => sum + p.price * p.stock, 0),
        change: { value: 15, type: 'increase' as const, period: 'ce mois' },
        icon: '💰',
        color: 'purple' as const,
        trend: { value: 15, direction: 'up' as const },
        description: 'Valeur totale du stock',
      },
    ],
    [products]
  );

  // Colonnes de la table
  const columns = useMemo(
    () => [
      {
        key: 'product',
        label: 'Produit',
        width: 'flex-1',
        sortable: true,
        render: (product: Product) => (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {product.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-slate-900 dark:text-white font-medium">{product.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">SKU: {product.sku}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        label: 'Catégorie',
        width: 'w-32',
        sortable: true,
        render: (product: Product) => (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-xs">
            {product.category}
          </span>
        ),
      },
      {
        key: 'price',
        label: 'Prix',
        width: 'w-24',
        sortable: true,
        render: (product: Product) => (
          <span className="text-slate-900 dark:text-white font-medium">
            {product.price.toLocaleString('fr-FR', {
              style: 'currency',
              currency: 'EUR',
            })}
          </span>
        ),
      },
      {
        key: 'stock',
        label: 'Stock',
        width: 'w-20',
        sortable: true,
        render: (product: Product) => (
          <span
            className={`px-2 py-1 rounded-full text-xs ${
              product.stock > 10
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : product.stock > 0
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}
          >
            {product.stock}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Statut',
        width: 'w-24',
        sortable: true,
        render: (product: Product) => (
          <span
            className={`px-2 py-1 rounded-full text-xs ${
              product.status === 'active'
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : product.status === 'inactive'
                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
            }`}
          >
            {product.status === 'active'
              ? 'Actif'
              : product.status === 'inactive'
                ? 'Inactif'
                : 'Brouillon'}
          </span>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-24',
        render: (product: Product) => (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={useCallback(() => {
                trackUserAction('edit_product', { productId: product.id, page: 'catalog' });
              }, [trackUserAction, product.id])}
              className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Modifier le produit"
              aria-label="Modifier le produit"
            >
              ✏️
            </button>
            <button
              onClick={useCallback(() => {
                trackUserAction('view_product', { productId: product.id, page: 'catalog' });
              }, [trackUserAction, product.id])}
              className="inline-flex items-center justify-center w-8 h-8 text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-all"
              title="Voir le produit"
              aria-label="Voir le produit"
            >
              👁️
            </button>
          </div>
        ),
      },
    ],
    [trackUserAction]
  );

  // Actions de la toolbar
  const toolbarActions = useMemo(
    () => (
      <div className="flex gap-2">
        <button
          onClick={useCallback(() => {
            trackUserAction('export_catalog', { page: 'catalog' });
          }, [trackUserAction])}
          className="px-4 py-2 bg-purple-500 text-white text-sm rounded-lg hover:bg-purple-600 transition-colors"
        >
          Exporter
        </button>
        <button
          onClick={useCallback(() => {
            trackUserAction('create_product', { page: 'catalog' });
          }, [trackUserAction])}
          className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-medium hover:from-pink-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          + Nouveau produit
        </button>
      </div>
    ),
    [trackUserAction]
  );

  // Gestion des erreurs
  if (hasError) {
    return (
      <PageLayout
        title="Catalogue Mode"
        description="Gérez votre catalogue de produits de prêt-à-porter"
        stats={[]}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Erreur de chargement
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {pageError?.message || 'Une erreur est survenue'}
            </p>
            <button
              onClick={useCallback(() => {
                retry();
                trackUserAction('retry_page', { page: 'catalog' });
              }, [retry, trackUserAction])}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  // État de chargement
  if (pageLoading) {
    return (
      <PageLayout
        title="Catalogue Mode"
        description="Gérez votre catalogue de produits de prêt-à-porter"
        stats={[]}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Chargement du catalogue...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Catalogue Mode"
      description="Gérez votre catalogue de produits de prêt-à-porter"
      stats={catalogMetrics}
      search={{
        value: '',
        onChange: useCallback(
          (value: string) => {
            trackUserAction('search_products', { query: value, page: 'catalog' });
          },
          [trackUserAction]
        ),
        placeholder: 'Rechercher par nom, SKU, catégorie...',
        label: 'Rechercher',
      }}
      actions={toolbarActions}
    >
      <div className="space-y-4">
        <DataTable
          data={products}
          columns={columns}
          loading={false}
          sortConfig={null}
          onSort={useCallback(
            (key: string) => {
              trackUserAction('sort_products', { column: key, page: 'catalog' });
            },
            [trackUserAction]
          )}
          emptyState={{
            icon: '👗',
            title: 'Aucun produit',
            description: 'Ajoutez votre premier produit pour commencer',
            action: {
              label: 'Ajouter un produit',
              onClick: useCallback(() => {
                trackUserAction('create_product_from_empty', { page: 'catalog' });
              }, [trackUserAction]),
            },
          }}
        />
      </div>
    </PageLayout>
  );
});

CatalogPage.displayName = 'CatalogPage';

export default CatalogPage;
