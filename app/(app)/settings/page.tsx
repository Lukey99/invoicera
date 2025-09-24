'use client';
import PageLayout from '../components/PageLayout';

export default function SettingsPage() {
  const settingsPanels = [
    {
      icon: '👤',
      title: 'Profil',
      color: 'from-blue-500 to-purple-600',
      items: [
        { icon: '📧', label: 'Email', value: 'demo@invoicera.dev' },
        { icon: '🆔', label: 'ID Utilisateur', value: 'demo' },
      ],
      action: 'Modifier le profil',
    },
    {
      icon: '💳',
      title: 'Stripe',
      color: 'from-purple-500 to-pink-600',
      items: [
        { icon: '🔑', label: 'Clé API', value: 'sk_test_••••••••••••••••' },
        { icon: '🌍', label: 'Mode', value: 'Test (Démo)' },
      ],
      action: 'Configurer Stripe',
    },
    {
      icon: '🏢',
      title: 'Workspace',
      color: 'from-green-500 to-emerald-600',
      items: [
        { icon: '🏷️', label: 'Nom', value: 'Demo Workspace' },
        { icon: '🌐', label: 'Domaine', value: 'invoicera.dev' },
      ],
      action: 'Modifier le workspace',
    },
    {
      icon: '🎨',
      title: 'Apparence',
      color: 'from-amber-500 to-orange-600',
      items: [
        { icon: '🌓', label: 'Thème', value: 'Système (Auto)' },
        { icon: '🔤', label: 'Langue', value: 'Français' },
      ],
      action: 'Personnaliser',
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
                className={`w-full mt-4 px-4 py-2 bg-gradient-to-r ${panel.color} text-white rounded-xl font-medium hover:opacity-90 transition-all duration-200`}
              >
                {panel.action}
              </button>
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
