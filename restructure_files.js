const fs = require('fs');

// Fichiers à restructurer
const files = [
  'app/(app)/catalog/page.tsx',
  'app/(app)/clients/page.tsx',
  'app/(app)/deliveries/page.tsx',
  'app/(app)/stripe/invoices/page.tsx',
  'app/(app)/demo-table-views/page.tsx',
];

files.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Supprimer l'appel à useTableWithViews existant
    content = content.replace(
      /\/\/ Configuration de la table avec vues[\s\S]*?}\);[\s]*$/m,
      '// Configuration de la table avec vues (déplacée après la déclaration de columns)'
    );

    // Trouver la déclaration de columns et ajouter useTableWithViews après
    const columnsMatch = content.match(/(const columns = useMemo\([\s\S]*?\);[\s]*$)/m);
    if (columnsMatch) {
      const columnsDeclaration = columnsMatch[1];
      const afterColumns = content.indexOf(columnsDeclaration) + columnsDeclaration.length;

      // Ajouter useTableWithViews après columns
      const useTableWithViewsCall = `
  // Configuration de la table avec vues
  const {
    data: paginatedItems,
    pagination,
    sortConfig,
    handleSort,
    handleSearch,
    handlePageChange,
    handlePageSizeChange,
    clearFilters,
    views,
    loadView,
    saveCurrentView,
  } = useTableWithViews({
    data: items,
    columns,
    tableId: '${filePath.includes('catalog') ? 'catalog' : filePath.includes('clients') ? 'clients' : filePath.includes('deliveries') ? 'deliveries' : filePath.includes('invoices') ? 'invoices' : 'demo-items'}',
    searchableFields: ['name', 'sku', 'id'],
    defaultViewConfig,
    // Simulation de la persistance
    onSaveView: async (view) => {
      console.log('💾 Sauvegarde de la vue:', view.name);
      await new Promise(resolve => setTimeout(resolve, 500));
      return { 
        ...view, 
        id: \`view_\${Date.now()}\`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    },
    onLoadViews: async (tableId) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return [
        {
          id: 'view_default',
          name: 'Vue par défaut',
          tableId: tableId,
          description: 'Vue standard',
          isDefault: true,
          isPublic: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          config: defaultViewConfig,
        },
      ];
    },
    onDeleteView: async (id) => {
      console.log('🗑️ Suppression de la vue:', id);
      await new Promise(resolve => setTimeout(resolve, 300));
    },
    onUpdateView: async (id, config) => {
      console.log('✏️ Mise à jour de la vue:', id, config);
      await new Promise(resolve => setTimeout(resolve, 300));
      return {
        id,
        name: 'Vue mise à jour',
        description: 'Vue mise à jour',
        tableId: tableId,
        isDefault: false,
        isPublic: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        config: { ...defaultViewConfig, ...config }
      };
    },
  });
`;

      content =
        content.slice(0, afterColumns) + useTableWithViewsCall + content.slice(afterColumns);
    }

    fs.writeFileSync(filePath, content);
    console.log(`✅ Restructuré ${filePath}`);
  }
});

console.log('🎉 Tous les fichiers ont été restructurés !');
