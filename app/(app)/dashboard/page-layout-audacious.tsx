'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import { MetricsGrid } from '../components';
import DeliveryNotificationCard from '../components/DeliveryNotificationCard';
import useDeliveryNotifications from '../hooks/useDeliveryNotifications';

export default function DashboardPageLayoutAudacious() {
  const [loading, setLoading] = useState(true);

  // Hook pour les notifications de livraison
  const { notifications, updateDeliveryStatus } = useDeliveryNotifications();

  // Calculer les totaux pour la compatibilité
  const totalCount = notifications?.totalCount || 0;
  const urgentCount = notifications?.urgentCount || 0;

  useEffect(() => {
    setLoading(false);
  }, []);

  // Métriques principales avec design audacieux et couleurs vives
  const metrics = useMemo(
    () => [
      {
        title: 'Revenus ce mois',
        value: '€8,420',
        change: { value: 12.5, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '💵',
        color: 'green' as const,
        trend: { value: 12.5, direction: 'up' as const },
        description: 'Croissance constante',
        gradient: 'from-emerald-500 via-green-500 to-teal-500',
        bgGradient: 'from-emerald-50 via-green-50 to-teal-50',
        darkBgGradient: 'from-emerald-900/20 via-green-900/20 to-teal-900/20',
      },
      {
        title: 'Factures payées',
        value: '24/30',
        change: { value: 8.2, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '✅',
        color: 'blue' as const,
        trend: { value: 8.2, direction: 'up' as const },
        description: 'Excellent taux de paiement',
        gradient: 'from-blue-500 via-indigo-500 to-purple-500',
        bgGradient: 'from-blue-50 via-indigo-50 to-purple-50',
        darkBgGradient: 'from-blue-900/20 via-indigo-900/20 to-purple-900/20',
      },
      {
        title: 'Livraisons en cours',
        value: totalCount.toString(),
        change: { value: 15, type: 'increase' as const, period: 'vs semaine dernière' },
        icon: '🚚',
        color: totalCount > 0 ? ('orange' as const) : ('green' as const),
        trend: { value: 15, direction: 'up' as const },
        description: totalCount > 0 ? `${urgentCount} urgentes` : 'Aucune livraison en cours',
        gradient:
          totalCount > 0
            ? 'from-orange-500 via-red-500 to-pink-500'
            : 'from-emerald-500 via-green-500 to-teal-500',
        bgGradient:
          totalCount > 0
            ? 'from-orange-50 via-red-50 to-pink-50'
            : 'from-emerald-50 via-green-50 to-teal-50',
        darkBgGradient:
          totalCount > 0
            ? 'from-orange-900/20 via-red-900/20 to-pink-900/20'
            : 'from-emerald-900/20 via-green-900/20 to-teal-900/20',
      },
      {
        title: 'Clients actifs',
        value: '156',
        change: { value: 5.8, type: 'increase' as const, period: 'vs mois dernier' },
        icon: '👥',
        color: 'purple' as const,
        trend: { value: 5.8, direction: 'up' as const },
        description: 'Base client en croissance',
        gradient: 'from-purple-500 via-pink-500 to-rose-500',
        bgGradient: 'from-purple-50 via-pink-50 to-rose-50',
        darkBgGradient: 'from-purple-900/20 via-pink-900/20 to-rose-900/20',
      },
    ],
    [totalCount, urgentCount]
  );

  const todayTasks = useMemo(
    () => [
      { task: 'Vérifier les livraisons en attente', priority: 'high', count: 3, color: 'red' },
      { task: 'Relancer factures ouvertes', priority: 'medium', count: 2, color: 'amber' },
      { task: 'Mettre à jour le catalogue', priority: 'low', count: 1, color: 'green' },
    ],
    []
  );

  const recentActivity = useMemo(
    () => [
      { action: 'Nouvelle facture créée', time: 'Il y a 2h', type: 'invoice', color: 'blue' },
      { action: 'Livraison mise à jour', time: 'Il y a 4h', type: 'delivery', color: 'green' },
      { action: 'Client ajouté', time: 'Hier', type: 'client', color: 'purple' },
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
      {/* Layout audacieux avec métriques en diagonale */}
      <section className="mb-12">
        <div className="relative">
          {/* Métriques principales avec layout créatif */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <div
                key={index}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${metric.bgGradient} dark:bg-gradient-to-br ${metric.darkBgGradient} p-5 border border-white/50 dark:border-slate-700/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl`}
              >
                {/* Effet de brillance */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center text-xl text-white shadow-lg`}
                    >
                      {metric.icon}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                        {metric.value}
                      </div>
                      <div className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                        {metric.title}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {metric.description}
                    </div>
                    <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <span className="text-sm font-bold">+{metric.change.value}%</span>
                      <span className="text-lg">↗</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Layout en Z avec livraisons et quick actions */}
      <section className="mb-12">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Livraisons - Colonne principale */}
          <div className="xl:col-span-2">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 border border-slate-700/50">
              {/* Effet de particules */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.15),transparent_50%)]"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(139,92,246,0.1),transparent_50%)]"></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl shadow-2xl">
                      🚚
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">Livraisons à suivre</h2>
                      {urgentCount > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="text-red-400 text-lg font-semibold">
                            {urgentCount} urgentes
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <a
                    href="/deliveries"
                    className="px-6 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-2xl transition-all duration-300 backdrop-blur-sm border border-white/20 hover:scale-105"
                  >
                    Voir toutes →
                  </a>
                </div>

                {totalCount > 0 ? (
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {notifications.notifications.slice(0, 4).map(notification => (
                        <div
                          key={notification.id}
                          className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105"
                        >
                          <DeliveryNotificationCard
                            notification={notification}
                            onUpdateStatus={updateDeliveryStatus}
                            onViewDetails={id => (window.location.href = `/deliveries/${id}`)}
                          />
                        </div>
                      ))}
                    </div>

                    {notifications.notifications.length > 4 && (
                      <div className="text-center pt-6 mt-6 border-t border-white/20">
                        <a
                          href="/deliveries"
                          className="text-white/70 hover:text-white font-medium transition-colors"
                        >
                          +{notifications.notifications.length - 4} autres livraisons →
                        </a>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-8xl mb-4 opacity-50">📦</div>
                    <p className="text-white/70 text-xl">Aucune livraison en attente</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions - Colonne latérale */}
          <div className="space-y-6">
            {/* À faire aujourd'hui */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 dark:from-amber-900/20 dark:via-orange-900/20 dark:to-red-900/20 p-6 border border-amber-200/50 dark:border-amber-800/50">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-400/20 to-orange-400/20 rounded-full -translate-y-10 translate-x-10"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-2xl text-white shadow-lg">
                    📋
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">À faire</h3>
                </div>

                <div className="space-y-3">
                  {todayTasks.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/50 dark:border-slate-700/50 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300"
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${
                          item.color === 'red'
                            ? 'bg-red-500'
                            : item.color === 'amber'
                              ? 'bg-amber-500'
                              : 'bg-green-500'
                        }`}
                      ></div>
                      <span className="text-slate-700 dark:text-slate-300 flex-1 font-medium text-sm">
                        {item.task}
                      </span>
                      <div
                        className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                          item.color === 'red'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : item.color === 'amber'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                              : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}
                      >
                        {item.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Activité récente */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 p-6 border border-blue-200/50 dark:border-blue-800/50">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full -translate-y-10 translate-x-10"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl text-white shadow-lg">
                    📈
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Activité</h3>
                </div>

                <div className="space-y-3">
                  {recentActivity.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/50 dark:border-slate-700/50 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                          item.color === 'blue'
                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                            : item.color === 'green'
                              ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                        }`}
                      >
                        {item.type === 'invoice' ? '🧾' : item.type === 'delivery' ? '🚚' : '👤'}
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-700 dark:text-slate-300 font-medium text-sm">
                          {item.action}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
