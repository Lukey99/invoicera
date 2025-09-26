/**
 * Tests pour TableViewSelector
 * Architecture robuste avec tests complets
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TableViewSelector from '../../app/(app)/components/TableViewSelector';
import { TableView } from '../../app/(app)/components/types/tableView';

// Mock des vues de test
const mockViews: TableView[] = [
  {
    id: 'view_1',
    name: 'Vue par défaut',
    description: 'Vue standard',
    tableId: 'test',
    isDefault: true,
    isPublic: false,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    config: {
      visibleColumns: ['name', 'status'],
      columnOrder: ['name', 'status'],
      filters: [],
      searchQuery: '',
      searchFields: ['name'],
      sortConfig: null,
      pageSize: 10,
      density: 'normal',
      showRowNumbers: false,
      stripedRows: true,
    },
  },
  {
    id: 'view_2',
    name: 'Vue personnalisée',
    description: 'Vue avec filtres',
    tableId: 'test',
    isDefault: false,
    isPublic: false,
    createdAt: '2025-01-02T00:00:00Z',
    updatedAt: '2025-01-02T00:00:00Z',
    config: {
      visibleColumns: ['name', 'status'],
      columnOrder: ['name', 'status'],
      filters: [{ key: 'status', value: 'active', operator: 'equals' }],
      searchQuery: '',
      searchFields: ['name'],
      sortConfig: null,
      pageSize: 10,
      density: 'normal',
      showRowNumbers: false,
      stripedRows: true,
    },
  },
  {
    id: 'view_3',
    name: 'Vue publique',
    description: 'Vue partagée',
    tableId: 'test',
    isDefault: false,
    isPublic: true,
    createdAt: '2025-01-03T00:00:00Z',
    updatedAt: '2025-01-03T00:00:00Z',
    config: {
      visibleColumns: ['name', 'status'],
      columnOrder: ['name', 'status'],
      filters: [],
      searchQuery: '',
      searchFields: ['name'],
      sortConfig: null,
      pageSize: 10,
      density: 'normal',
      showRowNumbers: false,
      stripedRows: true,
    },
  },
];

const defaultProps = {
  views: mockViews,
  currentView: mockViews[0],
  isLoading: false,
  onSelectView: jest.fn(),
  onSaveCurrentView: jest.fn(),
  onDeleteView: jest.fn(),
  onDuplicateView: jest.fn(),
  onSetDefault: jest.fn(),
  canCreateView: true,
  canDeleteView: (view: TableView) => !view.isDefault,
};

describe('TableViewSelector', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('affiche le nom de la vue actuelle', () => {
    render(<TableViewSelector {...defaultProps} />);

    expect(screen.getByText('Vue par défaut')).toBeInTheDocument();
  });

  it('affiche un indicateur de chargement', () => {
    render(<TableViewSelector {...defaultProps} isLoading={true} />);

    expect(screen.getByText('Chargement...')).toBeInTheDocument();
  });

  it('affiche "Sélectionner une vue" quand aucune vue n\'est sélectionnée', () => {
    render(<TableViewSelector {...defaultProps} currentView={null} />);

    expect(screen.getByText('Sélectionner une vue')).toBeInTheDocument();
  });

  it('ouvre le dropdown au clic', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText('Vues de table')).toBeInTheDocument();
    expect(screen.getByText('Vue personnalisée')).toBeInTheDocument();
  });

  it('sélectionne une vue au clic', async () => {
    const user = userEvent.setup();
    const onSelectView = jest.fn();
    render(<TableViewSelector {...defaultProps} onSelectView={onSelectView} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const viewItem = screen.getByText('Vue personnalisée');
    await user.click(viewItem);

    expect(onSelectView).toHaveBeenCalledWith(mockViews[1]);
  });

  it('ferme le dropdown après sélection', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const viewItem = screen.getByText('Vue personnalisée');
    await user.click(viewItem);

    await waitFor(
      () => {
        expect(screen.queryByText('Vues de table')).not.toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('affiche le bouton de création de vue', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText('+ Nouvelle vue')).toBeInTheDocument();
  });

  it('masque le bouton de création si canCreateView est false', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} canCreateView={false} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.queryByText('+ Nouvelle vue')).not.toBeInTheDocument();
  });

  it('affiche les indicateurs de vue par défaut et publique', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText('Par défaut')).toBeInTheDocument();
    expect(screen.getByText('Public')).toBeInTheDocument();
  });

  it("affiche le message d'état vide quand aucune vue", async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} views={[]} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText('Aucune vue disponible')).toBeInTheDocument();
  });

  it('affiche les actions contextuelles', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    // Vérifier que les icônes d'action sont présentes
    expect(screen.getAllByTitle('Dupliquer')).toHaveLength(3);
    expect(screen.getAllByTitle('Définir par défaut')).toHaveLength(2);
    expect(screen.getAllByTitle('Supprimer')).toHaveLength(2);
  });

  it('ne permet pas de supprimer la vue par défaut', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    // La vue par défaut ne devrait pas avoir de bouton de suppression
    const defaultViewItems = screen.getAllByText('Vue par défaut');
    const defaultViewItem = defaultViewItems[1].closest('div'); // Prendre le deuxième (dans le dropdown)
    const deleteButton = defaultViewItem?.querySelector('button[title="Supprimer"]');

    expect(deleteButton).not.toBeInTheDocument();
  });

  it('ouvre le dialog de sauvegarde', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const saveButton = screen.getByText('+ Nouvelle vue');
    await user.click(saveButton);

    expect(screen.getByText('Sauvegarder la vue actuelle')).toBeInTheDocument();
  });

  it('sauvegarde une nouvelle vue', async () => {
    const user = userEvent.setup();
    const onSaveCurrentView = jest.fn().mockResolvedValue(mockViews[0]);
    render(<TableViewSelector {...defaultProps} onSaveCurrentView={onSaveCurrentView} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const saveButton = screen.getByText('+ Nouvelle vue');
    await user.click(saveButton);

    const nameInput = screen.getByPlaceholderText('Nom de la vue');
    await user.type(nameInput, 'Nouvelle vue');

    const saveDialogButton = screen.getByText('Sauvegarder');
    await user.click(saveDialogButton);

    expect(onSaveCurrentView).toHaveBeenCalledWith('Nouvelle vue', '', false);
  });

  it('annule la sauvegarde', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const saveButton = screen.getByText('+ Nouvelle vue');
    await user.click(saveButton);

    const cancelButton = screen.getByText('Annuler');
    await user.click(cancelButton);

    await waitFor(
      () => {
        expect(screen.queryByText('Sauvegarder la vue actuelle')).not.toBeInTheDocument();
      },
      { timeout: 10000 }
    );
  });

  it('valide le nom requis', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    const saveButton = screen.getByText('+ Nouvelle vue');
    await user.click(saveButton);

    const saveDialogButton = screen.getByText('Sauvegarder');
    expect(saveDialogButton).toBeDisabled();
  });

  it('affiche la description de la vue', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText('Vue avec filtres')).toBeInTheDocument();
  });

  it('affiche la date de modification', async () => {
    const user = userEvent.setup();
    render(<TableViewSelector {...defaultProps} />);

    const button = screen.getByRole('button');
    await user.click(button);

    expect(screen.getByText(/01\/01\/2025/)).toBeInTheDocument();
  });
});
