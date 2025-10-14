'use client';
import { useState, memo, useCallback, useEffect } from 'react';
import PageLayout from '../components/PageLayout';
import { ProfileModal, WorkspaceModal, AppearanceModal } from '../components';
import { usePageOptimization } from '../hooks/usePageOptimization';
import type { ProfileData, WorkspaceData, AppearanceData } from '../components';

const SettingsPage = memo(() => {
  // Hook d'optimisation de page
  const {
    isLoading: pageLoading,
    error: pageError,
    hasError,
    retry,
    trackUserAction,
    trackPageView,
    performanceMetrics,
  } = usePageOptimization({
    pageName: 'settings',
    enableAnalytics: true,
    enablePerformanceTracking: true,
    enableErrorTracking: true,
    loadingDelay: 600,
    preloadResources: ['/api/settings', '/api/profile'],
  });
  // État des modales
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // État des données
  const [profileData, setProfileData] = useState<ProfileData>({
    email: 'demo@invoicera.dev',
    userId: 'demo',
    firstName: 'Demo',
    lastName: 'User',
    company: 'Demo Company',
  });


  const [workspaceData, setWorkspaceData] = useState<WorkspaceData>({
    name: 'Demo Workspace',
    domain: 'invoicera.dev',
    timezone: 'Europe/Paris',
    dateFormat: 'DD/MM/YYYY',
    currency: 'EUR',
    address: {
      street: '123 Rue de la Demo',
      city: 'Paris',
      postalCode: '75001',
      country: 'France',
    },
  });

  const [appearanceData, setAppearanceData] = useState<AppearanceData>({
    theme: 'system',
    language: 'fr',
    fontSize: 'medium',
    accentColor: 'blue',
    sidebarCollapsed: false,
    animations: true,
  });

  // Préférence source de données (mock vs live)
  const [useMockData, setUseMockData] = useState<boolean>(false);

  // Charger la préférence depuis localStorage côté client
  useEffect(() => {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('invoicera_data_source') : null;
      if (stored === 'mock') setUseMockData(true);
    } catch {}
  }, []);

  const toggleDataSource = useCallback(() => {
    setUseMockData(prev => {
      const next = !prev;
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('invoicera_data_source', next ? 'mock' : 'live');
          // Notifier les autres onglets
          window.dispatchEvent(new StorageEvent('storage', { key: 'invoicera_data_source', newValue: next ? 'mock' : 'live' }));
        }
      } catch {}
      return next;
    });
  }, []);

  const settingsPanels = [
    {
      icon: '👤',
      title: 'Profil',
      color: 'from-blue-500 to-purple-600',
      items: [
        { icon: '📧', label: 'Email', value: profileData.email },
        { icon: '🆔', label: 'ID Utilisateur', value: profileData.userId },
        {
          icon: '👤',
          label: 'Nom complet',
          value: `${profileData.firstName} ${profileData.lastName}`,
        },
        { icon: '🏢', label: 'Entreprise', value: profileData.company },
      ],
      action: 'Modifier le profil',
      modalKey: 'profile',
    },
    {
      icon: '🏢',
      title: 'Workspace',
      color: 'from-green-500 to-emerald-600',
      items: [
        { icon: '🏷️', label: 'Nom', value: workspaceData.name },
        { icon: '🌐', label: 'Domaine', value: workspaceData.domain },
        { icon: '🕐', label: 'Fuseau horaire', value: workspaceData.timezone },
        { icon: '📅', label: 'Format date', value: workspaceData.dateFormat },
      ],
      action: 'Modifier le workspace',
      modalKey: 'workspace',
    },
    {
      icon: '🎨',
      title: 'Apparence',
      color: 'from-amber-500 to-orange-600',
      items: [
        {
          icon: '🌓',
          label: 'Thème',
          value:
            appearanceData.theme === 'system'
              ? 'Système (Auto)'
              : appearanceData.theme === 'light'
                ? 'Clair'
                : 'Sombre',
        },
        {
          icon: '🔤',
          label: 'Langue',
          value: appearanceData.language === 'fr' ? 'Français' : 'English',
        },
        {
          icon: '📏',
          label: 'Taille police',
          value:
            appearanceData.fontSize === 'small'
              ? 'Petit'
              : appearanceData.fontSize === 'large'
                ? 'Grand'
                : 'Moyen',
        },
        { icon: '🎨', label: 'Couleur accent', value: appearanceData.accentColor },
      ],
      action: 'Personnaliser',
      modalKey: 'appearance',
    },
    {
      icon: '🧪',
      title: 'Données',
      color: 'from-slate-500 to-slate-700',
      items: [
        {
          icon: useMockData ? '🧩' : '🔗',
          label: 'Source des données',
          value: useMockData ? 'Mock (local)' : 'Temps réel (Supabase)',
        },
        {
          icon: '💾',
          label: 'Stockage préférence',
          value: 'localStorage: invoicera_data_source',
        },
      ],
      action: useMockData ? 'Basculer en données réelles' : 'Basculer en données mockées',
      modalKey: 'data-source',
    },
  ];

  return (
    <PageLayout title="Paramètres" description="Configurez votre application">
      <div className="grid gap-6 lg:grid-cols-2">
        {settingsPanels.map((panel, index) => (
          <div
            key={index}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 bg-gradient-to-br ${panel.color} rounded-lg flex items-center justify-center text-white font-bold text-lg`}
              >
                {panel.icon}
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                {panel.title}
              </h2>
            </div>
            <div className="space-y-3">
              {panel.items.map((item, itemIndex) => (
                <div
                  key={itemIndex}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50"
                >
                  <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{item.value}</p>
                  </div>
                </div>
              ))}
              <button
                onClick={() => {
                  if (panel.modalKey === 'data-source') {
                    toggleDataSource();
                    return;
                  }
                  setActiveModal(panel.modalKey);
                }}
                className={`w-full mt-4 px-4 py-2 bg-gradient-to-r ${panel.color} text-white rounded-xl font-medium hover:opacity-90 transition-all duration-200`}
              >
                {panel.action}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modales */}
      <ProfileModal
        isOpen={activeModal === 'profile'}
        onClose={() => setActiveModal(null)}
        onSave={data => {
          setProfileData(data);
          setActiveModal(null);
        }}
        initialData={profileData}
      />


      <WorkspaceModal
        isOpen={activeModal === 'workspace'}
        onClose={() => setActiveModal(null)}
        onSave={data => {
          setWorkspaceData(data);
          setActiveModal(null);
        }}
        initialData={workspaceData}
      />

      <AppearanceModal
        isOpen={activeModal === 'appearance'}
        onClose={() => setActiveModal(null)}
        onSave={data => {
          setAppearanceData(data);
          setActiveModal(null);
        }}
        initialData={appearanceData}
      />
    </PageLayout>
  );
});

SettingsPage.displayName = 'SettingsPage';

export default SettingsPage;
