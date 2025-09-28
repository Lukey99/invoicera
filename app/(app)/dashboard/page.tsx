'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import RevenueChart from '../components/RevenueChart';
import QuickActions from '../components/QuickActions';
import QuickActionsSections from '../components/QuickActionsSections';
import { useInvoices } from '../hooks/useInvoices';
import { useDeliveries } from '../hooks/useDeliveries';
import { useClients } from '../hooks/useClients';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  // Hooks pour les données Supabase
  const { 
    invoices, 
    loading: invoicesLoading, 
    getLargestPendingInvoices, 
    getInvoicesDueSoon, 
    getRecentlyPaidInvoices 
  } = useInvoices();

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

  const pendingInvoices = useMemo(() => {
    if (!invoices || invoices.length === 0) return 0;
    return invoices.filter(inv => inv.status === 'open').length;
  }, [invoices]);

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
        title: 'Factures en attente',
        value: pendingInvoices.toString(),
        description: 'En attente de paiement',
        icon: '⏳',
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
    [totalRevenue, paymentRate, paidInvoices, invoices, pendingInvoices, totalClients]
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

          {/* Nouvelles sections d'actions rapides */}
          <div className="xl:col-span-1">
            <QuickActionsSections />
          </div>
        </div>
      </section>

      {/* Section des factures importantes */}
      <section className="mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center text-white text-lg">
                📄
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Factures importantes
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Suivi des factures critiques et récentes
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Partie gauche : Dernières factures payées */}
            <div className="bg-slate-100/80 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  ✅
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Dernières factures payées
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Succès récents de paiement
                  </p>
                </div>
              </div>
              

              {invoices && invoices.length > 0 ? (
                <div className="space-y-3">
                  {/* Dernières factures payées */}
                  {invoices.filter(inv => inv.status === 'paid' && inv.paid_at).sort((a, b) => new Date(b.paid_at!).getTime() - new Date(a.paid_at!).getTime()).slice(0, 5).map(invoice => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors cursor-pointer"
                      onClick={() => window.location.href = `/stripe/invoices/${invoice.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                          💰
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {invoice.number || 'N/A'}
                          </p>
                          <p className="text-sm text-green-600 dark:text-green-400">
                            {invoice.customer || 'N/A'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Payée le {invoice.paid_at ? new Date(invoice.paid_at).toLocaleDateString('fr-FR') : 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {(invoice.total / 100).toLocaleString('fr-FR', { style: 'currency', currency: invoice.currency })}
                        </p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Payée
                        </span>
                      </div>
                    </div>
                  ))}

                  {invoices.filter(inv => inv.status === 'paid' && inv.paid_at).length === 0 && (
                    <div className="text-center py-6">
                      <div className="text-3xl mb-2 opacity-50">📄</div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">
                        Aucune facture payée
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-3xl mb-2 opacity-50">📄</div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Aucune facture trouvée
                  </p>
                </div>
              )}
            </div>

            {/* Partie droite : Factures en attente importantes */}
            <div className="bg-slate-100/80 dark:bg-slate-700/50 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  ⚠️
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Factures en attente
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Montants importants à récupérer
                  </p>
                </div>
              </div>
              

              {invoices && invoices.length > 0 ? (
                <div className="space-y-3">
                  {/* Plus grosses factures en attente */}
                  {invoices.filter(inv => inv.status === 'open').sort((a, b) => b.total - a.total).slice(0, 3).map(invoice => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors cursor-pointer"
                      onClick={() => window.location.href = `/stripe/invoices/${invoice.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                          💰
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {invoice.number || 'N/A'}
                          </p>
                          <p className="text-sm text-red-600 dark:text-red-400">
                            {invoice.customer || 'N/A'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Créée le {new Date(invoice.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {(invoice.total / 100).toLocaleString('fr-FR', { style: 'currency', currency: invoice.currency })}
                        </p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                          En attente
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Factures bientôt à échéance */}
                  {getInvoicesDueSoon(2).map(invoice => {
                    const daysSinceCreated = Math.floor((new Date().getTime() - new Date(invoice.created_at).getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div
                        key={invoice.id}
                        className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors cursor-pointer"
                        onClick={() => window.location.href = `/stripe/invoices/${invoice.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                            ⏰
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {invoice.number || 'N/A'}
                            </p>
                            <p className="text-sm text-orange-600 dark:text-orange-400">
                              {invoice.customer || 'N/A'}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Créée il y a {daysSinceCreated} jour{daysSinceCreated > 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {(invoice.total / 100).toLocaleString('fr-FR', { style: 'currency', currency: invoice.currency })}
                          </p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                            Bientôt due
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {getLargestPendingInvoices(3).length === 0 && getInvoicesDueSoon(2).length === 0 && (
                    <div className="text-center py-6">
                      <div className="text-3xl mb-2 opacity-50">✅</div>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">
                        Aucune facture en attente
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-3xl mb-2 opacity-50">📄</div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Aucune facture trouvée
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
}
