'use client';
import React, { useState } from 'react';
import Modal from './Modal';
import Select from './Select';

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: WorkspaceData) => void;
  initialData?: WorkspaceData;
}

export interface WorkspaceData {
  name: string;
  domain: string;
  timezone: string;
  dateFormat: string;
  currency: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

export default function WorkspaceModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: WorkspaceModalProps) {
  const [formData, setFormData] = useState<WorkspaceData>({
    name: initialData?.name || 'Demo Workspace',
    domain: initialData?.domain || 'invoicera.dev',
    timezone: initialData?.timezone || 'Europe/Paris',
    dateFormat: initialData?.dateFormat || 'DD/MM/YYYY',
    currency: initialData?.currency || 'EUR',
    address: {
      street: initialData?.address?.street || '123 Rue de la Demo',
      city: initialData?.address?.city || 'Paris',
      postalCode: initialData?.address?.postalCode || '75001',
      country: initialData?.address?.country || 'France',
    },
  });

  const [errors, setErrors] = useState<Partial<WorkspaceData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<WorkspaceData> = {};

    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'Nom du workspace requis (min 2 caractères)';
    }
    if (!formData.domain || formData.domain.length < 3) {
      newErrors.domain = 'Domaine valide requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
      onClose();
    }
  };

  const handleChange = (field: keyof WorkspaceData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddressChange = (field: keyof WorkspaceData['address'], value: string) => {
    setFormData(prev => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
  };

  const timezones = [
    { value: 'Europe/Paris', label: 'Europe/Paris (CET)' },
    { value: 'Europe/London', label: 'Europe/London (GMT)' },
    { value: 'America/New_York', label: 'America/New_York (EST)' },
    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST)' },
    { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST)' },
  ];

  const dateFormats = [
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (Français)' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (Américain)' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO)' },
  ];

  const currencies = [
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'USD', label: 'Dollar US ($)' },
    { value: 'GBP', label: 'Livre Sterling (£)' },
    { value: 'CAD', label: 'Dollar Canadien (C$)' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configuration Workspace">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nom du Workspace *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e => handleChange('name', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.name ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="Mon Workspace"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Domaine *
            </label>
            <input
              type="text"
              value={formData.domain}
              onChange={e => handleChange('domain', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.domain ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="mon-domaine.com"
            />
            {errors.domain && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.domain}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Fuseau horaire
            </label>
            <Select
              value={formData.timezone}
              onChange={e => handleChange('timezone', e.target.value)}
            >
              {timezones.map(tz => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Format de date
            </label>
            <Select
              value={formData.dateFormat}
              onChange={e => handleChange('dateFormat', e.target.value)}
            >
              {dateFormats.map(format => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Devise
            </label>
            <Select
              value={formData.currency}
              onChange={e => handleChange('currency', e.target.value)}
            >
              {currencies.map(currency => (
                <option key={currency.value} value={currency.value}>
                  {currency.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-4">
            Adresse de l'entreprise
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Rue
              </label>
              <input
                type="text"
                value={formData.address.street}
                onChange={e => handleAddressChange('street', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                placeholder="123 Rue de la Paix"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Ville
              </label>
              <input
                type="text"
                value={formData.address.city}
                onChange={e => handleAddressChange('city', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                placeholder="Paris"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Code postal
              </label>
              <input
                type="text"
                value={formData.address.postalCode}
                onChange={e => handleAddressChange('postalCode', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                placeholder="75001"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Pays
              </label>
              <input
                type="text"
                value={formData.address.country}
                onChange={e => handleAddressChange('country', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                placeholder="France"
              />
            </div>
          </div>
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
            className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-medium hover:opacity-90 transition-all duration-200"
          >
            Sauvegarder
          </button>
        </div>
      </form>
    </Modal>
  );
}
