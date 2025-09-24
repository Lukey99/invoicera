'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';

type Item = {
  id: string;
  name: string;
  unitPriceHT: number;
  vatRate: number;
  sku?: string;
};

export default function CatalogPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    const mockItems: Item[] = [
      { id: 'i_ts', name: 'Tee-shirt Indigo', unitPriceHT: 3000, vatRate: 20, sku: 'TS-IND-S' },
      { id: 'i_pn', name: 'Pantalon Noir', unitPriceHT: 6000, vatRate: 20, sku: 'PN-BLK-M' },
      { id: 'i_cp', name: 'Casquette Rouge', unitPriceHT: 1500, vatRate: 20, sku: 'CP-RED-OS' },
    ];
    setItems(mockItems);
    setLoading(false);
  }, []);

  const filteredItems = useMemo(
    () =>
      items.filter(i => !q || i.name.toLowerCase().includes(q) || i.sku?.toLowerCase().includes(q)),
    [items, q]
  );

  const columns = useMemo(
    () => [
      {
        key: 'product',
        label: 'Produit',
        width: 'flex-1',
        render: (item: Item) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {item.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-slate-900 dark:text-white font-medium">{item.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">SKU: {item.sku || '—'}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'unitPriceHT',
        label: 'Prix HT',
        width: 'w-32',
        render: (item: Item) => (
          <span className="text-lg font-semibold text-slate-900 dark:text-white">
            {(item.unitPriceHT / 100).toFixed(2)} €
          </span>
        ),
      },
      {
        key: 'vatRate',
        label: 'TVA',
        width: 'w-20',
        render: (item: Item) => (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
            {item.vatRate}%
          </span>
        ),
      },
      {
        key: 'priceTTC',
        label: 'Prix TTC',
        width: 'w-32',
        render: (item: Item) => {
          const priceTTC = item.unitPriceHT * (1 + item.vatRate / 100);
          return (
            <span className="text-lg font-semibold text-green-600 dark:text-green-400">
              {(priceTTC / 100).toFixed(2)} €
            </span>
          );
        },
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-24',
        render: () => (
          <div className="flex items-center justify-center gap-2">
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Modifier le produit"
              aria-label="Modifier le produit"
            >
              ✏️
            </button>
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-all"
              title="Dupliquer le produit"
              aria-label="Dupliquer le produit"
            >
              📋
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <PageLayout
      title="Catalogue"
      description="Gérez vos produits et services"
      stats={{ label: 'produit' + (items.length > 1 ? 's' : ''), value: items.length }}
      search={{ value: q, onChange: setQ, placeholder: 'Nom, SKU...', label: 'Rechercher' }}
      actions={
        <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl">
          + Nouveau produit
        </button>
      }
    >
      <DataTable
        data={filteredItems}
        columns={columns}
        loading={loading}
        emptyState={{
          icon: '📦',
          title: 'Catalogue vide',
          description: 'Ajoutez votre premier produit pour commencer',
          action: { label: 'Ajouter un produit', onClick: () => console.log('Ajouter produit') },
        }}
      />
    </PageLayout>
  );
}
