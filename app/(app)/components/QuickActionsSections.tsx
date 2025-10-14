'use client';

import React, { useState, useMemo, useEffect, useCallback, memo } from 'react';
import { useInvoices } from '../hooks/useInvoices';
import { useDeliveries } from '../hooks/useDeliveries';
import { useToast } from '../hooks/useToast';

interface QuickActionsSectionsProps {
  className?: string;
}

// ✅ MEILLEURE PRATIQUE: Composants plus petits et mémorisés
interface InvoiceCardProps {
  invoice: any;
  onAction: (invoiceId: string) => void;
  actionLabel: string;
  actionLoading?: boolean;
  formatCurrency: (amount: number, currency: string) => string;
  formatDate: (dateString: string) => string;
  variant: 'delivery' | 'reminder';
}

const InvoiceCard = memo(
  ({
    invoice,
    onAction,
    actionLabel,
    actionLoading = false,
    formatCurrency,
    formatDate,
    variant,
  }: InvoiceCardProps) => {
    const isDelivery = variant === 'delivery';
    const bgColor = isDelivery
      ? 'bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700'
      : 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-800';

    const buttonColor = isDelivery
      ? 'bg-green-500 hover:bg-green-600'
      : 'bg-red-500 hover:bg-red-600';

    return (
      <div
        className={`flex items-center justify-between p-4 rounded-lg transition-colors ${bgColor}`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold ${
              isDelivery
                ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                : 'bg-gradient-to-br from-red-500 to-orange-600'
            }`}
          >
            {invoice.number?.charAt(invoice.number.length - 1) || 'N/A'}
          </div>
          <div>
            <p className="font-medium text-slate-900 dark:text-white">{invoice.number || 'N/A'}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {invoice.customer || 'N/A'} • {formatCurrency(invoice.total, invoice.currency)}
            </p>
            {isDelivery ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Payée le {invoice.paid_at ? formatDate(invoice.paid_at) : 'N/A'}
              </p>
            ) : (
              <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                En retard de{' '}
                {invoice.created_at
                  ? Math.floor(
                      (new Date().getTime() - new Date(invoice.created_at).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                  : 0}{' '}
                jour
                {invoice.created_at &&
                Math.floor(
                  (new Date().getTime() - new Date(invoice.created_at).getTime()) /
                    (1000 * 60 * 60 * 24)
                ) > 1
                  ? 's'
                  : ''}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => onAction(invoice.id)}
          disabled={actionLoading}
          className={`px-4 py-2 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${buttonColor}`}
        >
          {actionLoading ? 'Création...' : actionLabel}
        </button>
      </div>
    );
  }
);

InvoiceCard.displayName = 'InvoiceCard';

export default function QuickActionsSections({ className = '' }: QuickActionsSectionsProps) {
  const { invoices } = useInvoices();
  const { deliveries, createDeliveryFromInvoice } = useDeliveries();
  const { addToast } = useToast();
  const [isCreatingDelivery, setIsCreatingDelivery] = useState<string | null>(null);

  // ✅ MEILLEURE PRATIQUE: useMemo pour éviter les recalculs inutiles
  const paidInvoicesWithoutDelivery = useMemo(() => {
    if (!invoices) return [] as any[];
    // Prendre les factures Stripe payées
    const paid = invoices.filter(inv => inv.status === 'paid');
    // Exclure celles qui ont déjà une livraison rattachée (deliveries.stripe_invoice_ref_id)
    const withoutDelivery = paid.filter(inv => {
      const stripeId = inv.stripe_invoice_id || inv.id;
      return !deliveries?.some(d => d.stripe_invoice_ref_id === stripeId);
    });
    // Trier par date de création la plus récente
    const sorted = withoutDelivery.sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return tb - ta;
    });
    return sorted;
  }, [invoices, deliveries]);

  // Factures urgentes non payées (plus de 30 jours)
  const urgentInvoices = useMemo(() => {
    if (!invoices) return [];
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return invoices.filter(
      invoice =>
        invoice.status === 'open' &&
        invoice.created_at &&
        new Date(invoice.created_at) < thirtyDaysAgo
    );
  }, [invoices]);

  // ✅ MEILLEURE PRATIQUE: useCallback pour éviter les re-créations de fonctions
  const handleCreateDelivery = useCallback(
    async (invoiceId: string) => {
      try {
        setIsCreatingDelivery(invoiceId);

        const invoice = invoices?.find(inv => inv.id === invoiceId);
        if (!invoice) throw new Error('Facture introuvable');

        // Empêcher les doublons: si une livraison existe déjà pour cette facture
        // (option: on peut vérifier côté DB via DeliveryService.search)

        // Générer une référence de livraison
        const deliveryRef = `DEL-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

        const deliveryData = {
          reference: deliveryRef,
          status: 'pending',
          // Lier à l'id Stripe de la facture (préférer stripe_invoice_id s'il existe)
          stripe_invoice_ref_id: invoice.stripe_invoice_id || invoiceId,
          collection: 'Commande en ligne',
          season: 'Automne 2025',
          supplier: 'Fournisseur principal',
          order_quantity: 1,
          delivery_date: new Date().toISOString().split('T')[0],
          category: 'Standard',
          priority: 'medium' as const,
          assignee: 'Équipe logistique',
        };

        await createDeliveryFromInvoice(invoiceId, deliveryData);
        addToast('success', `Livraison créée pour la facture ${invoice.number}`);
      } catch (error) {
        console.error('Erreur lors de la création de la livraison:', error);
        addToast('error', 'Erreur lors de la création de la livraison');
      } finally {
        setIsCreatingDelivery(null);
      }
    },
    [invoices, createDeliveryFromInvoice, addToast]
  );

  // Envoyer un rappel de paiement
  const handleSendReminder = useCallback(
    async (invoiceId: string) => {
      try {
        const invoice = invoices?.find(inv => inv.id === invoiceId);
        if (!invoice) throw new Error('Facture introuvable');

        const stripeId = invoice.stripe_invoice_id || invoice.number;
        if (!stripeId) throw new Error('Identifiant Stripe manquant');

        const res = await fetch(`/api/stripe/invoices/${stripeId}/send-reminder`, {
          method: 'POST',
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data?.error || 'Échec envoi rappel');
        }

        addToast('success', `Rappel envoyé pour la facture ${invoice.number}`);
      } catch (error) {
        console.error("Erreur lors de l'envoi du rappel:", error);
        addToast('error', "Erreur lors de l'envoi du rappel");
      }
    },
    [invoices, addToast]
  );

  // ✅ MEILLEURE PRATIQUE: useCallback pour les fonctions utilitaires
  const formatCurrency = useCallback((amount: number, currency: string = 'eur') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  }, []);

  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  return (
    <div className={`h-full flex flex-col space-y-6 ${className}`}>
      {/* Section : Factures payées sans livraison */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 flex-1 flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white text-lg">
            🚚
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Créer des livraisons
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Factures payées sans livraison ({paidInvoicesWithoutDelivery.length})
            </p>
          </div>
        </div>

        {paidInvoicesWithoutDelivery.length > 0 ? (
          <div className="space-y-3 flex-1 overflow-y-auto">
            {paidInvoicesWithoutDelivery.slice(0, 3).map(invoice => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                onAction={handleCreateDelivery}
                actionLabel="Créer livraison"
                actionLoading={isCreatingDelivery === invoice.id}
                formatCurrency={formatCurrency}
                formatDate={formatDate}
                variant="delivery"
              />
            ))}
            {paidInvoicesWithoutDelivery.length > 3 && (
              <div className="text-center py-2">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  +{paidInvoicesWithoutDelivery.length - 3} autres factures
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 flex-1 flex flex-col justify-center">
            <div className="text-4xl mb-3 opacity-50">✅</div>
            <p className="text-slate-600 dark:text-slate-400">
              Toutes les factures payées ont une livraison
            </p>
          </div>
        )}
      </div>

      {/* Section : Factures urgentes non payées */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 flex-1 flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center text-white text-lg">
            ⚠️
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Rappels de paiement
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Factures urgentes non payées ({urgentInvoices.length})
            </p>
          </div>
        </div>

        {urgentInvoices.length > 0 ? (
          <div className="space-y-3 flex-1 overflow-y-auto">
            {urgentInvoices.slice(0, 3).map(invoice => (
              <InvoiceCard
                key={invoice.id}
                invoice={invoice}
                onAction={handleSendReminder}
                actionLabel="Envoyer rappel"
                formatCurrency={formatCurrency}
                formatDate={formatDate}
                variant="reminder"
              />
            ))}
            {urgentInvoices.length > 3 && (
              <div className="text-center py-2">
                <a
                  href="/stripe/invoices?filter=overdue"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
                >
                  <span>Voir tous les rappels</span>
                  <span className="text-xs bg-red-600 px-2 py-0.5 rounded-full">
                    +{urgentInvoices.length - 3}
                  </span>
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 flex-1 flex flex-col justify-center">
            <div className="text-4xl mb-3 opacity-50">✅</div>
            <p className="text-slate-600 dark:text-slate-400">Aucune facture urgente en attente</p>
          </div>
        )}
      </div>
    </div>
  );
}
