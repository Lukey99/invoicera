'use client';

import { useMemo, useState } from 'react';
import {
  Plus,
  FileText,
  Truck,
  Users,
  Settings,
  AlertCircle,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';
import Modal from './Modal';
import { useToast } from '../hooks/useToast';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  href?: string;
  onClick?: () => void;
  urgent?: boolean;
}

interface QuickActionsProps {
  className?: string;
}

export default function QuickActions({ className = '' }: QuickActionsProps) {
  const [showClientModal, setShowClientModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const { success, error } = useToast();

  const actions: QuickAction[] = useMemo(
    () => [
      {
        id: 'new-invoice',
        title: 'Nouvelle facture',
        description: 'Créer une facture Stripe',
        icon: <FileText className="w-5 h-5" />,
        color: 'text-blue-600 dark:text-blue-400',
        bgColor: 'bg-blue-50 dark:bg-blue-900/20',
        href: '/stripe/invoices',
      },
      {
        id: 'new-delivery',
        title: 'Nouveau ticket',
        description: 'Créer un ticket de livraison',
        icon: <Truck className="w-5 h-5" />,
        color: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-50 dark:bg-green-900/20',
        onClick: () => setShowDeliveryModal(true),
      },
      {
        id: 'add-client',
        title: 'Nouveau client',
        description: 'Ajouter un client',
        icon: <Users className="w-5 h-5" />,
        color: 'text-purple-600 dark:text-purple-400',
        bgColor: 'bg-purple-50 dark:bg-purple-900/20',
        onClick: () => setShowClientModal(true),
      },
      {
        id: 'view-analytics',
        title: 'Analytics',
        description: 'Voir les statistiques',
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'text-orange-600 dark:text-orange-400',
        bgColor: 'bg-orange-50 dark:bg-orange-900/20',
        href: '/dashboard',
      },
    ],
    []
  );

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="space-y-6">
        {/* Actions rapides */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Actions rapides
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {actions.map(action => {
              const Component = action.href ? 'a' : 'button';
              const props = action.href
                ? { href: action.href }
                : { onClick: action.onClick, type: 'button' as const };

              return (
                <Component
                  key={action.id}
                  {...props}
                  className="group relative overflow-hidden rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/50 dark:border-slate-700/50 p-4 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg text-left"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl ${action.bgColor} flex items-center justify-center ${action.color} group-hover:scale-110 transition-transform duration-200`}
                    >
                      {action.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {action.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {action.description}
                      </p>
                    </div>
                    <div className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                      {action.href ? '→' : '+'}
                    </div>
                  </div>
                </Component>
              );
            })}
          </div>
        </div>

        {/* Widget de statut système */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
              <div>
                <h4 className="font-medium text-slate-900 dark:text-white text-sm">
                  Système opérationnel
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Toutes les fonctionnalités disponibles
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-green-600 dark:text-green-400">En ligne</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <Settings className="w-3 h-3 inline mr-1" />
                Config
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de création rapide de client */}
      <Modal
        isOpen={showClientModal}
        onClose={() => setShowClientModal(false)}
        title="Nouveau client"
        size="md"
      >
        <ClientCreationForm
          onSave={clientData => {
            console.log('Nouveau client créé:', clientData);
            success('Client créé avec succès !');
            setShowClientModal(false);
          }}
          onCancel={() => setShowClientModal(false)}
        />
      </Modal>

      {/* Modal de création rapide de livraison */}
      <Modal
        isOpen={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        title="Nouveau ticket de livraison"
        size="lg"
      >
        <DeliveryCreationForm
          onSave={deliveryData => {
            console.log('Nouvelle livraison créée:', deliveryData);
            success('Ticket de livraison créé avec succès !');
            setShowDeliveryModal(false);
          }}
          onCancel={() => setShowDeliveryModal(false)}
        />
      </Modal>
    </div>
  );
}

// Composant de formulaire de création de client
function ClientCreationForm({
  onSave,
  onCancel,
}: {
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: 'France',
    },
    type: 'individual',
    category: 'standard',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Nom du client *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          placeholder="Nom complet du client"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Email
        </label>
        <input
          type="email"
          value={formData.email}
          onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          placeholder="client@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Téléphone
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          placeholder="+33 1 23 45 67 89"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Créer le client
        </button>
      </div>
    </form>
  );
}

// Composant de formulaire de création de livraison
function DeliveryCreationForm({
  onSave,
  onCancel,
}: {
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    reference: '',
    clientName: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: 'France',
    },
    priority: 'normal',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Référence *
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={formData.reference}
            onChange={e => setFormData(prev => ({ ...prev, reference: e.target.value }))}
            className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            placeholder="LIV-2024-0101-001"
            required
          />
          <button
            type="button"
            onClick={generateReference}
            className="px-3 py-2 text-sm bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-500 transition-colors"
          >
            Générer
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Nom du client *
        </label>
        <input
          type="text"
          value={formData.clientName}
          onChange={e => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          placeholder="Nom du client"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Adresse *
        </label>
        <input
          type="text"
          value={formData.address.street}
          onChange={e =>
            setFormData(prev => ({
              ...prev,
              address: { ...prev.address, street: e.target.value },
            }))
          }
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white mb-2"
          placeholder="123 Rue de la Paix"
          required
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={formData.address.city}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                address: { ...prev.address, city: e.target.value },
              }))
            }
            className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            placeholder="Ville"
            required
          />
          <input
            type="text"
            value={formData.address.postalCode}
            onChange={e =>
              setFormData(prev => ({
                ...prev,
                address: { ...prev.address, postalCode: e.target.value },
              }))
            }
            className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            placeholder="75001"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Priorité
        </label>
        <select
          value={formData.priority}
          onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
        >
          <option value="low">Basse</option>
          <option value="normal">Normale</option>
          <option value="high">Haute</option>
          <option value="urgent">Urgente</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
          placeholder="Instructions spéciales..."
          rows={3}
        />
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Créer la livraison
        </button>
      </div>
    </form>
  );
}
