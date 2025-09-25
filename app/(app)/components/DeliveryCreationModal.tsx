'use client';
import React, { useState } from 'react';
import Modal from './Modal';
import Select from './Select';

export interface DeliveryCreationData {
  reference: string;
  clientName: string;
  clientEmail?: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  notes?: string;
  priority: 'low' | 'normal' | 'high';
  invoiceId: string;
  invoiceNumber?: string;
  totalAmount: number;
  currency: string;
}

export interface DeliveryCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: DeliveryCreationData) => void;
  invoiceData?: {
    id: string;
    number?: string;
    customer?: string;
    total: number;
    currency: string;
  };
}

export default function DeliveryCreationModal({
  isOpen,
  onClose,
  onSave,
  invoiceData,
}: DeliveryCreationModalProps) {
  const [formData, setFormData] = useState<DeliveryCreationData>({
    reference: '',
    clientName: invoiceData?.customer || '',
    clientEmail: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: 'France',
    },
    notes: '',
    priority: 'normal',
    invoiceId: invoiceData?.id || '',
    invoiceNumber: invoiceData?.number || '',
    totalAmount: invoiceData?.total || 0,
    currency: invoiceData?.currency || 'EUR',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        return {
          ...prev,
          [parent]: {
            ...(prev[parent as keyof typeof prev] as any),
            [child]: value,
          },
        };
      }
      return {
        ...prev,
        [field]: value,
      };
    });

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.reference.trim()) {
      newErrors.reference = 'La référence est requise';
    }

    if (!formData.clientName.trim()) {
      newErrors.clientName = 'Le nom du client est requis';
    }

    if (!formData.address.street.trim()) {
      newErrors['address.street'] = "L'adresse est requise";
    }

    if (!formData.address.city.trim()) {
      newErrors['address.city'] = 'La ville est requise';
    }

    if (!formData.address.postalCode.trim()) {
      newErrors['address.postalCode'] = 'Le code postal est requis';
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

  const generateReference = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');

    const reference = `LIV-${year}-${month}${day}-${random}`;
    setFormData(prev => ({ ...prev, reference }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Créer une livraison" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations de la facture */}
        {invoiceData && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
              Facture source
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700 dark:text-blue-300">Numéro:</span>
                <span className="ml-2 font-medium">{invoiceData.number}</span>
              </div>
              <div>
                <span className="text-blue-700 dark:text-blue-300">Montant:</span>
                <span className="ml-2 font-medium">
                  {(invoiceData.total / 100).toFixed(2)} {invoiceData.currency}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Référence de la livraison */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Référence de la livraison *
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={formData.reference}
              onChange={e => handleInputChange('reference', e.target.value)}
              className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.reference
                  ? 'border-red-300 dark:border-red-600'
                  : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="LIV-2025-0101-001"
            />
            <button
              type="button"
              onClick={generateReference}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-500 transition-colors"
            >
              Générer
            </button>
          </div>
          {errors.reference && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.reference}</p>
          )}
        </div>

        {/* Informations client */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nom du client *
            </label>
            <input
              type="text"
              value={formData.clientName}
              onChange={e => handleInputChange('clientName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.clientName
                  ? 'border-red-300 dark:border-red-600'
                  : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="Nom du client"
            />
            {errors.clientName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.clientName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Email du client
            </label>
            <input
              type="email"
              value={formData.clientEmail}
              onChange={e => handleInputChange('clientEmail', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              placeholder="client@example.com"
            />
          </div>
        </div>

        {/* Adresse de livraison */}
        <div>
          <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
            Adresse de livraison
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Adresse *
              </label>
              <input
                type="text"
                value={formData.address.street}
                onChange={e => handleInputChange('address.street', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors['address.street']
                    ? 'border-red-300 dark:border-red-600'
                    : 'border-slate-300 dark:border-slate-600'
                } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
                placeholder="123 Rue de la Paix"
              />
              {errors['address.street'] && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {errors['address.street']}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Ville *
                </label>
                <input
                  type="text"
                  value={formData.address.city}
                  onChange={e => handleInputChange('address.city', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors['address.city']
                      ? 'border-red-300 dark:border-red-600'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
                  placeholder="Paris"
                />
                {errors['address.city'] && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors['address.city']}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Code postal *
                </label>
                <input
                  type="text"
                  value={formData.address.postalCode}
                  onChange={e => handleInputChange('address.postalCode', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors['address.postalCode']
                      ? 'border-red-300 dark:border-red-600'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
                  placeholder="75001"
                />
                {errors['address.postalCode'] && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors['address.postalCode']}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Pays
                </label>
                <input
                  type="text"
                  value={formData.address.country}
                  onChange={e => handleInputChange('address.country', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  placeholder="France"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Priorité et notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Priorité
            </label>
            <Select
              value={formData.priority}
              onChange={e => handleInputChange('priority', e.target.value)}
            >
              <option value="low">Faible</option>
              <option value="normal">Normale</option>
              <option value="high">Élevée</option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Notes
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={e => handleInputChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              placeholder="Instructions spéciales..."
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-500 transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Créer la livraison
          </button>
        </div>
      </form>
    </Modal>
  );
}
