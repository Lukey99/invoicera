'use client';
import React, { useState } from 'react';
import Modal from './Modal';

interface AppearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: AppearanceData) => void;
  initialData?: AppearanceData;
}

export interface AppearanceData {
  theme: 'light' | 'dark' | 'system';
  language: string;
  fontSize: 'small' | 'medium' | 'large';
  accentColor: string;
  sidebarCollapsed: boolean;
  animations: boolean;
}

export default function AppearanceModal({ isOpen, onClose, onSave, initialData }: AppearanceModalProps) {
  const [formData, setFormData] = useState<AppearanceData>({
    theme: initialData?.theme || 'system',
    language: initialData?.language || 'fr',
    fontSize: initialData?.fontSize || 'medium',
    accentColor: initialData?.accentColor || 'blue',
    sidebarCollapsed: initialData?.sidebarCollapsed || false,
    animations: initialData?.animations || true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleChange = (field: keyof AppearanceData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const themes = [
    { value: 'light', label: 'Clair', icon: '☀️' },
    { value: 'dark', label: 'Sombre', icon: '🌙' },
    { value: 'system', label: 'Système (Auto)', icon: '🔄' },
  ];

  const languages = [
    { value: 'fr', label: 'Français', flag: '🇫🇷' },
    { value: 'en', label: 'English', flag: '🇺🇸' },
    { value: 'es', label: 'Español', flag: '🇪🇸' },
    { value: 'de', label: 'Deutsch', flag: '🇩🇪' },
  ];

  const fontSizes = [
    { value: 'small', label: 'Petit', description: 'Plus compact' },
    { value: 'medium', label: 'Moyen', description: 'Standard' },
    { value: 'large', label: 'Grand', description: 'Plus lisible' },
  ];

  const accentColors = [
    { value: 'blue', label: 'Bleu', color: 'bg-blue-500' },
    { value: 'purple', label: 'Violet', color: 'bg-purple-500' },
    { value: 'green', label: 'Vert', color: 'bg-green-500' },
    { value: 'red', label: 'Rouge', color: 'bg-red-500' },
    { value: 'orange', label: 'Orange', color: 'bg-orange-500' },
    { value: 'pink', label: 'Rose', color: 'bg-pink-500' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Personnaliser l'apparence">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Thème
          </label>
          <div className="grid grid-cols-3 gap-3">
            {themes.map(theme => (
              <label
                key={theme.value}
                className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.theme === theme.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={theme.value}
                  checked={formData.theme === theme.value}
                  onChange={(e) => handleChange('theme', e.target.value)}
                  className="sr-only"
                />
                <span className="text-2xl mb-2">{theme.icon}</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {theme.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Langue
          </label>
          <div className="grid grid-cols-2 gap-3">
            {languages.map(lang => (
              <label
                key={lang.value}
                className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.language === lang.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="language"
                  value={lang.value}
                  checked={formData.language === lang.value}
                  onChange={(e) => handleChange('language', e.target.value)}
                  className="sr-only"
                />
                <span className="text-lg mr-3">{lang.flag}</span>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  {lang.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Taille de police
          </label>
          <div className="space-y-2">
            {fontSizes.map(size => (
              <label
                key={size.value}
                className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.fontSize === size.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="fontSize"
                  value={size.value}
                  checked={formData.fontSize === size.value}
                  onChange={(e) => handleChange('fontSize', e.target.value)}
                  className="sr-only"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    {size.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {size.description}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Couleur d'accent
          </label>
          <div className="grid grid-cols-3 gap-3">
            {accentColors.map(color => (
              <label
                key={color.value}
                className={`relative flex flex-col items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.accentColor === color.value
                    ? 'border-slate-400 ring-2 ring-blue-500'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="accentColor"
                  value={color.value}
                  checked={formData.accentColor === color.value}
                  onChange={(e) => handleChange('accentColor', e.target.value)}
                  className="sr-only"
                />
                <div className={`w-8 h-8 rounded-full ${color.color} mb-2`}></div>
                <span className="text-xs font-medium text-slate-900 dark:text-white">
                  {color.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.sidebarCollapsed}
              onChange={(e) => handleChange('sidebarCollapsed', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Barre latérale réduite par défaut
            </span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.animations}
              onChange={(e) => handleChange('animations', e.target.checked)}
              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Activer les animations et transitions
            </span>
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg font-medium hover:opacity-90 transition-all duration-200"
          >
            Appliquer
          </button>
        </div>
      </form>
    </Modal>
  );
}
