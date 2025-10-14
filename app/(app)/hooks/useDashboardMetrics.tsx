import { useMemo } from 'react';
import type { Invoice, Client, Metric, DashboardMetrics } from '../types';

interface UseDashboardMetricsProps {
  invoices: Invoice[] | null;
  clients: Client[] | null;
}

export const useDashboardMetrics = ({ invoices, clients }: UseDashboardMetricsProps) => {
  const metricsData = useMemo((): DashboardMetrics => {
    const hasInvoices = invoices && invoices.length > 0;

    if (!hasInvoices) {
      return {
        totalRevenue: 0,
        paidInvoices: 0,
        paymentRate: 0,
        pendingInvoices: 0,
        totalClients: clients?.length || 0,
      };
    }

    // Utiliser les factures Supabase
    const totalRevenue = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + (inv.total || 0), 0) / 100;
    const paidInvoices = invoices.filter(inv => inv.status === 'paid').length;
    const pendingInvoices = invoices.filter(inv => inv.status === 'open').length;

    const totalInvoices = invoices.length;
    const paymentRate = totalInvoices > 0 ? Math.round((paidInvoices / totalInvoices) * 100) : 0;
    const totalClients = clients?.length || 0;

    return {
      totalRevenue,
      paidInvoices,
      paymentRate,
      pendingInvoices,
      totalClients,
    };
  }, [invoices, clients]);

  const metrics = useMemo(
    (): Metric[] => [
      {
        title: "Chiffre d'affaires",
        value: `€${metricsData.totalRevenue.toLocaleString('fr-FR', { maximumFractionDigits: 0 })}`,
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
        value: `${metricsData.paymentRate}%`,
        description: `${metricsData.paidInvoices}/${invoices?.length || 0} factures payées`,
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
        value: metricsData.pendingInvoices.toString(),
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
        value: metricsData.totalClients.toString(),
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
    [metricsData, invoices]
  );

  return {
    metrics,
    metricsData,
  };
};
