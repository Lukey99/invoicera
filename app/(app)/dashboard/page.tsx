'use client';
import { useState, useEffect, useMemo } from 'react';
import KpiCard from '../components/KpiCard';
import PageLayout from '../components/PageLayout';

type KPI = {
  label: string;
  value: string;
  icon: string;
  color: string;
  trend?: string;
  change?: string;
};

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const mockKpis: KPI[] = [
      {
        label: 'Factures payées',
        value: '12',
        icon: '✅',
        color: 'from-green-500 to-emerald-600',
        trend: '+12%',
        change: 'vs mois dernier',
      },
      {
        label: 'Factures ouvertes',
        value: '3',
        icon: '⏳',
        color: 'from-amber-500 to-orange-600',
        trend: '-5%',
        change: 'vs mois dernier',
      },
      {
        label: 'Livraisons à traiter',
        value: '7',
        icon: '🚚',
        color: 'from-blue-500 to-cyan-600',
        trend: '+2',
        change: 'nouvelles',
      },
      {
        label: 'CA du mois',
        value: '24,5k€',
        icon: '💰',
        color: 'from-purple-500 to-pink-600',
        trend: '+18%',
        change: 'vs mois dernier',
      },
    ];
    setKpis(mockKpis);
    setLoading(false);
  }, []);

  const todayTasks = useMemo(
    () => [
      { task: 'Vérifier les livraisons en attente', priority: 'high', count: 3 },
      { task: 'Relancer factures ouvertes', priority: 'medium', count: 2 },
      { task: 'Mettre à jour le catalogue', priority: 'low', count: 1 },
    ],
    []
  );

  const recentActivity = useMemo(
    () => [
      { action: 'Nouvelle facture créée', time: 'Il y a 2h', type: 'invoice' },
      { action: 'Livraison mise à jour', time: 'Il y a 4h', type: 'delivery' },
      { action: 'Client ajouté', time: 'Hier', type: 'client' },
    ],
    []
  );

  return (
    <PageLayout
      title="Dashboard"
      description="Vue d'overview de votre activité"
      stats={{
        label: new Date().toLocaleDateString('fr-FR', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        value: '',
      }}
    >
      {/* KPIs Grid */}
      <section className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <div className="col-span-4 text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-500 dark:text-slate-400">Chargement des données...</p>
          </div>
        ) : (
          kpis.map(kpi => (
            <KpiCard
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              icon={kpi.icon}
              color={kpi.color}
              trend={kpi.trend}
              change={kpi.change}
            />
          ))
        )}
      </section>

      {/* Quick Actions */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📋</span>À faire aujourd&apos;hui
          </h2>
          <div className="space-y-3">
            {todayTasks.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    item.priority === 'high'
                      ? 'bg-red-500'
                      : item.priority === 'medium'
                        ? 'bg-amber-500'
                        : 'bg-green-500'
                  }`}
                ></div>
                <span className="text-slate-700 dark:text-slate-300 flex-1">{item.task}</span>
                <span className="text-xs bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-400 px-2 py-1 rounded-full">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700 p-6 hover:shadow-xl transition-shadow duration-300">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="text-2xl">📈</span>
            Activité récente
          </h2>
          <div className="space-y-3">
            {recentActivity.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                    item.type === 'invoice'
                      ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      : item.type === 'delivery'
                        ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                  }`}
                >
                  {item.type === 'invoice' ? '🧾' : item.type === 'delivery' ? '🚚' : '👤'}
                </div>
                <div className="flex-1">
                  <p className="text-slate-700 dark:text-slate-300 text-sm font-medium">
                    {item.action}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
