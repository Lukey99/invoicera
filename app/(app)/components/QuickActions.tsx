'use client';

import { useMemo } from 'react';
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

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  href: string;
  urgent?: boolean;
}

interface QuickActionsProps {
  className?: string;
}

export default function QuickActions({ className = '' }: QuickActionsProps) {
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
        href: '/deliveries',
      },
      {
        id: 'add-client',
        title: 'Nouveau client',
        description: 'Ajouter un client',
        icon: <Users className="w-5 h-5" />,
        color: 'text-purple-600 dark:text-purple-400',
        bgColor: 'bg-purple-50 dark:bg-purple-900/20',
        href: '/clients',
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
            {actions.map(action => (
              <a
                key={action.id}
                href={action.href}
                className="group relative overflow-hidden rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/50 dark:border-slate-700/50 p-4 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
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
                    →
                  </div>
                </div>
              </a>
            ))}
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
    </div>
  );
}
