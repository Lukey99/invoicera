import React, { memo, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Invoice } from '../../types';
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber';

interface InvoiceSectionProps {
  invoices: Invoice[];
  getLargestPendingInvoices: (count: number) => Invoice[];
  getInvoicesDueSoon: (count: number) => Invoice[];
}

const InvoiceCard = memo<{
  invoice: Invoice;
  type: 'paid' | 'pending' | 'due';
  onClick: (id: string) => void;
}>(({ invoice, type, onClick }) => {
  const handleClick = useCallback(() => {
    onClick(invoice.id);
  }, [invoice.id, onClick]);

  const getCardStyles = () => {
    switch (type) {
      case 'paid':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30';
      case 'pending':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30';
      case 'due':
        return 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/30';
      default:
        return '';
    }
  };

  const getIconStyles = () => {
    switch (type) {
      case 'paid':
        return 'bg-green-500';
      case 'pending':
        return 'bg-red-500';
      case 'due':
        return 'bg-orange-500';
      default:
        return '';
    }
  };

  const getStatusBadge = () => {
    switch (type) {
      case 'paid':
        return {
          text: 'Payée',
          class: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        };
      case 'pending':
        return {
          text: 'En attente',
          class: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        };
      case 'due':
        return {
          text: 'Bientôt due',
          class: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
        };
      default:
        return { text: '', class: '' };
    }
  };

  const getDateText = () => {
    if (type === 'paid' && invoice.paid_at) {
      return `Payée le ${new Date(invoice.paid_at).toLocaleDateString('fr-FR')}`;
    }
    if (invoice.created_at) {
      const daysSinceCreated = Math.floor(
        (new Date().getTime() - new Date(invoice.created_at).getTime()) / (1000 * 60 * 60 * 24)
      );
      return `Créée il y a ${daysSinceCreated} jour${daysSinceCreated > 1 ? 's' : ''}`;
    }
    return 'N/A';
  };

  const statusBadge = getStatusBadge();

  return (
    <div 
      className={`flex items-center justify-between p-4 ${getCardStyles()} rounded-lg border transition-colors cursor-pointer`}
      onClick={handleClick}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 ${getIconStyles()} rounded-lg flex items-center justify-center text-white text-sm font-bold`}
        >
          💰
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white">{invoice.number || 'N/A'}</p>
          <p
            className={`text-sm ${type === 'paid' ? 'text-green-600 dark:text-green-400' : type === 'pending' ? 'text-red-600 dark:text-red-400' : 'text-orange-600 dark:text-orange-400'}`}
          >
            {invoice.customer || 'N/A'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{getDateText()}</p>
        </div>
      </div>
      <div className="text-right">
        {(() => {
          const amountCents = typeof invoice.total === 'number' ? invoice.total : 0;
          const animatedEuros = useAnimatedNumber(amountCents / 100);
          try {
            const cur = (invoice.currency || 'EUR').toUpperCase();
            return (
              <p className="font-bold text-slate-900 dark:text-white">
                {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(animatedEuros)}
              </p>
            );
          } catch {
            return (
              <p className="font-bold text-slate-900 dark:text-white">{animatedEuros.toFixed(2)} €</p>
            );
          }
        })()}
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge.class}`}
        >
          {statusBadge.text}
        </span>
      </div>
    </div>
  );
});

InvoiceCard.displayName = 'InvoiceCard';

const EmptyState = memo<{ message: string }>(({ message }) => (
  <div className="text-center py-6">
    <div className="text-3xl mb-2 opacity-50">📄</div>
    <p className="text-slate-600 dark:text-slate-400 text-sm">{message}</p>
  </div>
));

EmptyState.displayName = 'EmptyState';

const InvoiceSection = memo<InvoiceSectionProps>(
  ({ invoices, getLargestPendingInvoices, getInvoicesDueSoon }) => {
  const handleInvoiceClick = useCallback((id: string) => {
    window.location.href = `/stripe/invoices/${id}`;
  }, []);

    const paidInvoices = invoices
      .filter(inv => inv.status === 'paid' && inv.paid_at)
      .sort((a, b) => new Date(b.paid_at!).getTime() - new Date(a.paid_at!).getTime())
      .slice(0, 3);

    const pendingInvoices = getLargestPendingInvoices(3);
    const dueInvoices = getInvoicesDueSoon(2);

    return (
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Dernières factures payées */}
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
                  <AnimatePresence initial={false}>
                    {paidInvoices.map(invoice => (
                      <motion.div
                        key={invoice.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        <InvoiceCard
                          invoice={invoice}
                          type="paid"
                          onClick={handleInvoiceClick}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {paidInvoices.length === 0 && <EmptyState message="Aucune facture payée" />}
                </div>
              ) : (
                <EmptyState message="Aucune facture trouvée" />
              )}
            </div>

            {/* Factures en attente importantes */}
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
                  <AnimatePresence initial={false}>
                    {pendingInvoices.map(invoice => (
                      <motion.div
                        key={invoice.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        <InvoiceCard
                          invoice={invoice}
                          type="pending"
                          onClick={handleInvoiceClick}
                        />
                      </motion.div>
                    ))}

                    {dueInvoices.map(invoice => (
                      <motion.div
                        key={invoice.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        <InvoiceCard
                          invoice={invoice}
                          type="due"
                          onClick={handleInvoiceClick}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {pendingInvoices.length === 0 && dueInvoices.length === 0 && (
                    <EmptyState message="Aucune facture en attente" />
                  )}
                </div>
              ) : (
                <EmptyState message="Aucune facture trouvée" />
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
);

InvoiceSection.displayName = 'InvoiceSection';

export default InvoiceSection;
