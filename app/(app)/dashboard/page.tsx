'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import RevenueChart from '../components/RevenueChart';
import QuickActions from '../components/QuickActions';
import { useInvoices } from '../hooks/useInvoices';
import { useDeliveries } from '../hooks/useDeliveries';
import { useClients } from '../hooks/useClients';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  // Hooks pour les données Supabase
  const { invoices, loading: invoicesLoading } = useInvoices();
  const { deliveries, loading: deliveriesLoading } = useDeliveries();
  const { clients, loading: clientsLoading } = useClients();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Données de revenus pour le graphique (données de démonstration)
  const revenueData = useMemo(() => {
    return []; // Utilise les données de démonstration du composant
  }, []);

  // Calculs des métriques
  const totalRevenue = useMemo(() => {
    if (!invoices || invoices.length === 0) return 0;
    return invoices.reduce((sum, inv) => sum + (inv.total || 0), 0) / 100;
  }, [invoices]);

  const paidInvoices = useMemo(() => {
    if (!invoices || invoices.length === 0) return 0;
    return invoices.filter(inv => inv.status === 'paid').length;
  }, [invoices]);

  const paymentRate = useMemo(() => {
    if (!invoices || invoices.length === 0) return 0;
    return Math.round((paidInvoices / invoices.length) * 100);
  }, [invoices, paidInvoices]);

  const inTransitDeliveries = useMemo(() => {
    if (!deliveries || deliveries.length === 0) return 0;
    return deliveries.filter(d => d.status === 'in_transit').length;
  }, [deliveries]);

  const totalClients = useMemo(() => {
    return clients ? clients.length : 0;
  }, [clients]);

  // Métriques principales
  const metrics = useMemo(
    () => [
      {
        title: "Chiffre d'affaires",
        value: `€${totalRevenue.toLocaleString('fr-FR', { maximumFractionDigits: 0 })}`,
        description: 'Total des factures',
        icon: '💰',
        bgClass:
          'bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/20 dark:to-green-800/20',
        borderClass: 'border-emerald-200/50 dark:border-emerald-700/50',
        textClass: 'text-emerald-600 dark:text-emerald-400',
        iconBgClass: 'bg-gradient-to-br from-emerald-500 to-green-600',
        trend: { value: 12.5, direction: 'up' as const },
      },
      {
        title: 'Taux de paiement',
        value: `${paymentRate}%`,
        description: `${paidInvoices}/${invoices?.length || 0} factures payées`,
        icon: '✅',
        bgClass:
          'bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-800/20',
        borderClass: 'border-blue-200/50 dark:border-blue-700/50',
        textClass: 'text-blue-600 dark:text-blue-400',
        iconBgClass: 'bg-gradient-to-br from-blue-500 to-indigo-600',
        trend: { value: 2.1, direction: 'up' as const },
      },
      {
        title: 'Livraisons en cours',
        value: inTransitDeliveries.toString(),
        description: 'Tickets actifs',
        icon: '🚚',
        bgClass:
          'bg-gradient-to-br from-orange-50 to-red-100 dark:from-orange-900/20 dark:to-red-800/20',
        borderClass: 'border-orange-200/50 dark:border-orange-700/50',
        textClass: 'text-orange-600 dark:text-orange-400',
        iconBgClass: 'bg-gradient-to-br from-orange-500 to-red-600',
        trend: { value: 5, direction: 'up' as const },
      },
      {
        title: 'Clients',
        value: totalClients.toString(),
        description: 'Base clients',
        icon: '👥',
        bgClass:
          'bg-gradient-to-br from-purple-50 to-pink-100 dark:from-purple-900/20 dark:to-pink-800/20',
        borderClass: 'border-purple-200/50 dark:border-purple-700/50',
        textClass: 'text-purple-600 dark:text-purple-400',
        iconBgClass: 'bg-gradient-to-br from-purple-500 to-pink-600',
        trend: { value: 8, direction: 'up' as const },
      },
    ],
    [totalRevenue, paymentRate, paidInvoices, invoices, inTransitDeliveries, totalClients]
  );

  if (loading) {
    return (
      <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Chargement du dashboard...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Dashboard" description="Vue d'overview de votre activité">
      {/* Métriques principales */}
      <section className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <div
              key={metric.title}
              className={`${metric.bgClass} rounded-2xl p-6 border ${metric.borderClass} transform transition-all duration-300 hover:scale-105`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className={`text-sm font-medium ${metric.textClass}`}>{metric.title}</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                    {metric.value}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {metric.description}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <span
                      className={`text-xs font-medium ${
                        metric.trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {metric.trend.direction === 'up' ? '↗' : '↘'} {metric.trend.value}%
                    </span>
                    <span className="text-xs text-slate-500">vs mois dernier</span>
                  </div>
                </div>
                <div
                  className={`w-12 h-12 ${metric.iconBgClass} rounded-xl flex items-center justify-center text-white text-xl shadow-lg`}
                >
                  {metric.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section principale avec graphique et actions */}
      <section className="mb-8">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Graphique de revenus */}
          <div className="xl:col-span-2">
            <RevenueChart data={revenueData} className="w-full" />
          </div>

          {/* Actions rapides */}
          <div className="xl:col-span-1">
            <QuickActions className="h-full" />
          </div>
        </div>
      </section>

      {/* Section des livraisons récentes */}
      <section className="mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white text-lg">
                🚚
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Livraisons récentes
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Dernières activités de livraison
                </p>
              </div>
            </div>
            <a
              href="/deliveries"
              className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
            >
              Voir toutes
            </a>
          </div>

          {deliveries && deliveries.length > 0 ? (
            <div className="space-y-3">
              {deliveries.slice(0, 5).map(delivery => (
                <div
                  key={delivery.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                      {delivery.reference?.charAt(delivery.reference.length - 1) || 'N/A'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {delivery.reference || 'N/A'}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {delivery.collection || 'N/A'} • {delivery.supplier || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        delivery.status === 'delivered'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : delivery.status === 'in_transit'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            : delivery.status === 'late'
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}
                    >
                      {delivery.status === 'delivered' && '✅ Livré'}
                      {delivery.status === 'in_transit' && '🚚 En cours'}
                      {delivery.status === 'late' && '⚠️ En retard'}
                      {delivery.status === 'pending' && '⏳ En attente'}
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {delivery.updated_at
                        ? new Date(delivery.updated_at).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-3 opacity-50">📦</div>
              <p className="text-slate-600 dark:text-slate-400">Aucune livraison trouvée</p>
            </div>
          )}
        </div>
      </section>

      {/* Section des factures récentes */}
      <section className="mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center text-white text-lg">
                📄
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Factures récentes
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Dernières factures créées
                </p>
              </div>
            </div>
            <a
              href="/stripe/invoices"
              className="px-4 py-2 bg-purple-500 text-white text-sm font-medium rounded-lg hover:bg-purple-600 transition-colors"
            >
              Voir toutes
            </a>
          </div>

          {invoices && invoices.length > 0 ? (
            <div className="space-y-3">
              {invoices.slice(0, 5).map(invoice => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                      {invoice.number?.charAt(invoice.number.length - 1) || 'N/A'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {invoice.number || 'N/A'}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {invoice.customer || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {(invoice.total / 100).toLocaleString('fr-FR', {
                        style: 'currency',
                        currency: invoice.currency,
                      })}
                    </p>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        invoice.status === 'paid'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : invoice.status === 'open'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                      }`}
                    >
                      {invoice.status === 'paid' && '✅ Payée'}
                      {invoice.status === 'open' && '⏳ Ouverte'}
                      {invoice.status === 'void' && '❌ Annulée'}
                      {invoice.status === 'uncollectible' && '⚠️ Irrécupérable'}
                    </span>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {invoice.created_at
                        ? new Date(invoice.created_at).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-3 opacity-50">📄</div>
              <p className="text-slate-600 dark:text-slate-400">Aucune facture trouvée</p>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
}
