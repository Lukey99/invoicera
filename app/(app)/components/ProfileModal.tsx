'use client';
import React, { useState } from 'react';
import Modal from './Modal';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProfileData) => void;
  initialData?: ProfileData;
}

export interface ProfileData {
  email: string;
  userId: string;
  firstName: string;
  lastName: string;
  company: string;
}

export default function ProfileModal({ isOpen, onClose, onSave, initialData }: ProfileModalProps) {
  const [formData, setFormData] = useState<ProfileData>({
    email: initialData?.email || 'demo@invoicera.dev',
    userId: initialData?.userId || 'demo',
    firstName: initialData?.firstName || 'Demo',
    lastName: initialData?.lastName || 'User',
    company: initialData?.company || 'Demo Company',
  });

  const [errors, setErrors] = useState<Partial<ProfileData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<ProfileData> = {};

    if (!formData.email || !formData.email.includes('@')) {
      newErrors.email = 'Email valide requis';
    }
    if (!formData.userId || formData.userId.length < 3) {
      newErrors.userId = 'ID utilisateur doit contenir au moins 3 caractères';
    }
    if (!formData.firstName || formData.firstName.length < 2) {
      newErrors.firstName = 'Prénom requis (min 2 caractères)';
    }
    if (!formData.lastName || formData.lastName.length < 2) {
      newErrors.lastName = 'Nom requis (min 2 caractères)';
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

  const handleChange = (field: keyof ProfileData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier le profil">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Prénom *
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.firstName ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="Votre prénom"
            />
            {errors.firstName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Nom *
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                errors.lastName ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
              } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
              placeholder="Votre nom"
            />
            {errors.lastName && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.email ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
            } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
            placeholder="votre@email.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ID Utilisateur *
          </label>
          <input
            type="text"
            value={formData.userId}
            onChange={(e) => handleChange('userId', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
              errors.userId ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
            } bg-white dark:bg-slate-700 text-slate-900 dark:text-white`}
            placeholder="votre_id_utilisateur"
          />
          {errors.userId && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.userId}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Entreprise
          </label>
          <input
            type="text"
            value={formData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            placeholder="Nom de votre entreprise"
          />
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
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-all duration-200"
          >
            Sauvegarder
          </button>
        </div>
      </form>
    </Modal>
  );
}
