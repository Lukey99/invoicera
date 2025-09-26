# 📊 Système de Vues de Table

Le système de vues de table permet aux utilisateurs de sauvegarder et gérer différentes configurations de filtres, tri, colonnes et pagination pour leurs tables de données.

## ✨ Fonctionnalités

- **Sauvegarde de vues** : Enregistrer des configurations personnalisées
- **Vues prédéfinies** : Vues par défaut et publiques
- **Gestion des colonnes** : Afficher/masquer et réorganiser les colonnes
- **Filtres persistants** : Sauvegarder les filtres appliqués
- **Tri personnalisé** : Mémoriser les préférences de tri
- **Pagination** : Conserver la taille de page préférée
- **Duplication** : Créer des vues basées sur des existantes
- **Vues par défaut** : Définir une vue par défaut
- **Partage** : Vues publiques partagées entre utilisateurs

## 🏗️ Architecture

### Composants principaux

```
app/(app)/components/
├── types/
│   └── tableView.ts          # Types et interfaces
├── TableViewSelector.tsx     # Sélecteur de vues
└── Toolbar.tsx              # Toolbar avec intégration des vues

app/(app)/hooks/
├── useTableViewManager.tsx   # Gestion des vues
└── useTableWithViews.tsx     # Hook combiné
```

### Types principaux

```typescript
interface TableView {
  id: string;
  name: string;
  description?: string;
  isDefault?: boolean;
  isPublic?: boolean;
  createdAt: string;
  updatedAt: string;
  config: TableViewConfig;
}

interface TableViewConfig {
  visibleColumns: string[];
  columnOrder: string[];
  columnWidths?: Record<string, string>;
  filters: FilterConfig[];
  searchQuery: string;
  searchFields: string[];
  sortConfig: SortConfig | null;
  pageSize: number;
  density?: 'compact' | 'normal' | 'comfortable';
  showRowNumbers?: boolean;
  stripedRows?: boolean;
}
```

## 🚀 Utilisation

### 1. Configuration de base

```typescript
import { useTableWithViews } from '../hooks/useTableWithViews';
import { TableViewConfig } from '../components/types/tableView';

const defaultViewConfig: TableViewConfig = {
  visibleColumns: ['name', 'status', 'value'],
  columnOrder: ['name', 'status', 'value'],
  filters: [],
  searchQuery: '',
  searchFields: ['name', 'id'],
  sortConfig: null,
  pageSize: 10,
  density: 'normal',
  showRowNumbers: false,
  stripedRows: true,
};

const {
  data,
  pagination,
  sortConfig,
  handleSort,
  handleFilter,
  handleSearch,
  views,
  loadView,
  saveCurrentView,
} = useTableWithViews({
  data: items,
  tableId: 'my-table',
  defaultViewConfig,
  onSaveView: async view => {
    /* API call */
  },
  onLoadViews: async tableId => {
    /* API call */
  },
  onDeleteView: async id => {
    /* API call */
  },
  onUpdateView: async (id, config) => {
    /* API call */
  },
});
```

### 2. Intégration dans le Toolbar

```typescript
<PageLayout
  title="Ma page"
  search={{ value: '', onChange: handleSearch }}
  filters={filters}
  actions={actions}
  views={views} // ← Intégration des vues
>
  {/* Contenu de la page */}
</PageLayout>
```

### 3. Gestion des vues

```typescript
// Charger une vue
loadView(selectedView);

// Sauvegarder la vue actuelle
await saveCurrentView();

// Les actions sont gérées automatiquement par le TableViewSelector
```

## 🎨 Interface utilisateur

### Sélecteur de vues

Le `TableViewSelector` fournit une interface intuitive avec :

- **Dropdown** avec liste des vues disponibles
- **Bouton de sauvegarde** pour créer de nouvelles vues
- **Actions contextuelles** : dupliquer, définir par défaut, supprimer
- **Indicateurs visuels** : vue par défaut, vue publique
- **Dialog de sauvegarde** avec nom et description

### Actions disponibles

- ⭐ **Définir par défaut** : Marquer une vue comme vue par défaut
- 📋 **Dupliquer** : Créer une copie d'une vue existante
- 🗑️ **Supprimer** : Supprimer une vue (sauf la vue par défaut)
- 💾 **Sauvegarder** : Créer une nouvelle vue à partir de la configuration actuelle

## 🔧 Configuration avancée

### Persistance des données

Le système est conçu pour être agnostique de la source de données. Vous devez implémenter les callbacks :

```typescript
const onSaveView = async (view: TableView): Promise<TableView> => {
  const response = await fetch('/api/table-views', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(view),
  });
  return response.json();
};

const onLoadViews = async (tableId: string): Promise<TableView[]> => {
  const response = await fetch(`/api/table-views?tableId=${tableId}`);
  return response.json();
};
```

### Personnalisation des permissions

```typescript
const viewsConfig = {
  // ... autres props
  canCreateView: user.canCreateViews,
  canDeleteView: view => !view.isDefault && user.canDeleteViews,
};
```

## 📱 Responsive Design

Le système s'adapte automatiquement aux différentes tailles d'écran :

- **Desktop** : Dropdown complet avec toutes les actions
- **Tablet** : Interface simplifiée
- **Mobile** : Mode compact avec actions essentielles

## 🧪 Tests

### Tests unitaires

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import TableViewSelector from '../TableViewSelector';

test('affiche la liste des vues', () => {
  const views = [/* mock views */];
  render(<TableViewSelector views={views} />);

  expect(screen.getByText('Vue par défaut')).toBeInTheDocument();
});
```

### Tests d'intégration

```typescript
import { useTableWithViews } from '../useTableWithViews';

test('synchronise la configuration avec les vues', () => {
  const { result } = renderHook(() =>
    useTableWithViews({
      data: mockData,
      tableId: 'test',
      defaultViewConfig,
    })
  );

  act(() => {
    result.current.handleFilter('status', 'active', 'equals');
  });

  expect(result.current.views.currentView).toBeDefined();
});
```

## 🚀 Déploiement

### Variables d'environnement

```env
# Configuration de la base de données pour les vues
DATABASE_URL=postgresql://...
TABLE_VIEWS_TABLE=table_views

# Configuration des permissions
ENABLE_PUBLIC_VIEWS=true
MAX_VIEWS_PER_USER=50
```

### Migration de base de données

```sql
CREATE TABLE table_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT FALSE,
  config JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  user_id UUID REFERENCES users(id)
);

CREATE INDEX idx_table_views_table_id ON table_views(table_id);
CREATE INDEX idx_table_views_user_id ON table_views(user_id);
```

## 🔮 Roadmap

- [ ] **Vues partagées** : Partage de vues entre équipes
- [ ] **Templates** : Vues prédéfinies par type de table
- [ ] **Import/Export** : Sauvegarde et restauration de vues
- [ ] **Analytics** : Statistiques d'utilisation des vues
- [ ] **Permissions avancées** : Contrôle d'accès granulaire
- [ ] **Vues conditionnelles** : Vues basées sur le rôle utilisateur

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/amazing-feature`)
3. Commit les changements (`git commit -m 'Add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.
