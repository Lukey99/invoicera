'use client';
import React, { useState } from 'react';
import Modal from './Modal';
import Select from './Select';

interface StripeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: StripeData) => void;
  initialData?: StripeData;
}

export interface StripeData {
  apiKey: string;
  mode: 'test' | 'live';
  webhookSecret: string;
  currency: string;
  country: string;
}

export default function StripeModal({ isOpen, onClose, onSave, initialData }: StripeModalProps) {
  const [formData, setFormData] = useState<StripeData>({
    apiKey: initialData?.apiKey || 'sk_test_••••••••••••••••',
    mode: initialData?.mode || 'test',
    webhookSecret: initialData?.webhookSecret || 'whsec_••••••••••••••••',
    currency: initialData?.currency || 'EUR',
    country: initialData?.country || 'FR',
  });

  const [errors, setErrors] = useState<Partial<StripeData>>({});
  const [showApiKey, setShowApiKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<StripeData> = {};

    if (!formData.apiKey || formData.apiKey.length < 20) {
      newErrors.apiKey = 'Clé API Stripe valide requise';
    }
    if (!formData.webhookSecret || formData.webhookSecret.length < 20) {
      newErrors.webhookSecret = 'Secret webhook valide requis';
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

  const handleChange = (field: keyof StripeData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const currencies = [
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'USD', label: 'Dollar US ($)' },
    { value: 'GBP', label: 'Livre Sterling (£)' },
    { value: 'CAD', label: 'Dollar Canadien (C$)' },
  ];

  const countries = [
    { value: 'FR', label: 'France' },
    { value: 'US', label: 'États-Unis' },
    { value: 'GB', label: 'Royaume-Uni' },
    { value: 'CA', label: 'Canada' },
    { value: 'DE', label: 'Allemagne' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configuration Stripe">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 dark:text-amber-400">⚠️</span>
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Attention :</strong> Ne partagez jamais vos clés secrètes. Utilisez les clés
              de test en développement.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Mode
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="mode"
                value="test"
                checked={formData.mode === 'test'}
                onChange={e => handleChange('mode', e.target.value)}
                className="mr-2"
              />
              <span className="text-slate-700 dark:text-slate-300">Test (Démo)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="mode"
                value="live"
                checked={formData.mode === 'live'}
                onChange={e => handleChange('mode', e.target.value)}
                className="mr-2"
              />
              <span className="text-slate-700 dark:text-slate-300">Production</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Clé API {formData.mode === 'test' ? 'Test' : 'Live'} *
          </label>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              value={formData.apiKey}
              onChange={e => handleChange('apiKey', e.target.value)}
              className={`w-full px-3 py-2 pr-20 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.apiKey ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder={`sk_${formData.mode}_••••••••••••••••`}
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              {showApiKey ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.apiKey && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.apiKey}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Secret Webhook *
          </label>
          <div className="relative">
            <input
              type={showWebhookSecret ? 'text' : 'password'}
              value={formData.webhookSecret}
              onChange={e => handleChange('webhookSecret', e.target.value)}
              className={`w-full px-3 py-2 pr-20 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.webhookSecret ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="whsec_••••••••••••••••"
            />
            <button
              type="button"
              onClick={() => setShowWebhookSecret(!showWebhookSecret)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              {showWebhookSecret ? '🙈' : '👁️'}
            </button>
          </div>
          {errors.webhookSecret && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.webhookSecret}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Pays
            </label>
            <Select
              value={formData.country}
              onChange={e => handleChange('country', e.target.value)}
            >
              {countries.map(country => (
                <option key={country.value} value={country.value}>
                  {country.label}
                </option>
              ))}
            </Select>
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
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-medium hover:opacity-90 transition-all duration-200"
          >
            Sauvegarder
          </button>
        </div>
      </form>
    </Modal>
  );
}
