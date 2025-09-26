/**
 * Composant de sélection des vues de table
 * Architecture robuste avec gestion d'état stable
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { TableViewSelectorProps, TableView } from './types/tableView';

export default function TableViewSelector({
  views,
  currentView,
  isLoading,
  onSelectView,
  onSaveCurrentView,
  onDeleteView,
  onDuplicateView,
  onSetDefault,
  canCreateView = true,
  canDeleteView = () => true,
  className = '',
}: TableViewSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveForm, setSaveForm] = useState({
    name: '',
    description: '',
    isPublic: false,
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Fermer le dropdown au clic en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Gestionnaires d'événements
  const handleToggleDropdown = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const handleSelectView = useCallback(
    (view: TableView) => {
      onSelectView(view);
      setIsOpen(false);
    },
    [onSelectView]
  );

  const handleSaveView = useCallback(async () => {
    if (!saveForm.name.trim()) return;

    setIsSaving(true);
    try {
      await onSaveCurrentView(saveForm.name, saveForm.description, saveForm.isPublic);
      setShowSaveDialog(false);
      setSaveForm({ name: '', description: '', isPublic: false });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setIsSaving(false);
    }
  }, [saveForm, onSaveCurrentView]);

  const handleDuplicateView = useCallback(
    async (view: TableView) => {
      const newName = prompt(`Nom de la nouvelle vue (basée sur "${view.name}"):`);
      if (newName?.trim()) {
        try {
          await onDuplicateView(view.id, newName);
        } catch (error) {
          console.error('Erreur lors de la duplication:', error);
        }
      }
    },
    [onDuplicateView]
  );

  const handleDeleteView = useCallback(
    async (view: TableView) => {
      if (confirm(`Supprimer la vue "${view.name}" ?`)) {
        try {
          await onDeleteView(view.id);
        } catch (error) {
          console.error('Erreur lors de la suppression:', error);
        }
      }
    },
    [onDeleteView]
  );

  const handleSetDefault = useCallback(
    async (view: TableView) => {
      try {
        await onSetDefault(view.id);
      } catch (error) {
        console.error('Erreur lors de la définition par défaut:', error);
      }
    },
    [onSetDefault]
  );

  const handleOpenSaveDialog = useCallback(() => {
    setShowSaveDialog(true);
    setSaveForm({ name: '', description: '', isPublic: false });
  }, []);

  const handleCloseSaveDialog = useCallback(() => {
    setShowSaveDialog(false);
    setSaveForm({ name: '', description: '', isPublic: false });
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Bouton principal */}
      <button
        ref={buttonRef}
        onClick={handleToggleDropdown}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
      >
        <span className="text-slate-700 dark:text-slate-300">
          {isLoading ? 'Chargement...' : currentView?.name || 'Sélectionner une vue'}
        </span>
        <span className="text-slate-500">{isOpen ? '▼' : '▲'}</span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-50"
        >
          <div className="p-4">
            {/* En-tête */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Vues de table
              </h3>
              {canCreateView && (
                <button
                  onClick={handleOpenSaveDialog}
                  className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  + Nouvelle vue
                </button>
              )}
            </div>

            {/* Liste des vues */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {views.length === 0 ? (
                <div className="text-center py-4 text-slate-500 dark:text-slate-400">
                  Aucune vue disponible
                </div>
              ) : (
                views.map(view => (
                  <div
                    key={view.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      currentView?.id === view.id
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700'
                        : 'bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                    }`}
                    onClick={() => handleSelectView(view)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900 dark:text-white truncate">
                            {view.name}
                          </span>
                          {view.isDefault && (
                            <span className="px-2 py-0.5 text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full">
                              Par défaut
                            </span>
                          )}
                          {view.isPublic && (
                            <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
                              Public
                            </span>
                          )}
                        </div>
                        {view.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">
                            {view.description}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                          Modifié le {new Date(view.updatedAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        {!view.isDefault && (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              handleSetDefault(view);
                            }}
                            className="p-1 text-slate-400 hover:text-green-600 transition-colors"
                            title="Définir par défaut"
                          >
                            ⭐
                          </button>
                        )}
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            handleDuplicateView(view);
                          }}
                          className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                          title="Dupliquer"
                        >
                          📋
                        </button>
                        {!view.isDefault && canDeleteView(view) && (
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              handleDeleteView(view);
                            }}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                            title="Supprimer"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dialog de sauvegarde */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-96 max-w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Sauvegarder la vue actuelle
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  value={saveForm.name}
                  onChange={e => setSaveForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  placeholder="Nom de la vue"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={saveForm.description}
                  onChange={e => setSaveForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  placeholder="Description optionnelle"
                  rows={3}
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={saveForm.isPublic}
                  onChange={e => setSaveForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="mr-2"
                />
                <label htmlFor="isPublic" className="text-sm text-slate-700 dark:text-slate-300">
                  Vue publique (partagée)
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleCloseSaveDialog}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveView}
                disabled={!saveForm.name.trim() || isSaving}
                className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {isSaving ? 'Sauvegarde...' : 'Sauvegarder'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
