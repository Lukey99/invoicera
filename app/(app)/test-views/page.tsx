'use client';
import { useState } from 'react';
import PageLayout from '../components/PageLayout';

export default function TestViewsPage() {
  const [searchValue, setSearchValue] = useState('');

  return (
    <PageLayout
      title="Test - Vues de table"
      description="Test simple du système de vues"
      search={{
        value: searchValue,
        onChange: setSearchValue,
        placeholder: 'Rechercher...',
        label: 'Rechercher',
      }}
    >
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Test des vues de table</h2>
        <p className="text-gray-600">
          Cette page teste le système de vues sans les hooks complexes.
        </p>
        <div className="mt-4">
          <p>Valeur de recherche: {searchValue}</p>
        </div>
      </div>
    </PageLayout>
  );
}
