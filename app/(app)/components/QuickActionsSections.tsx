'use client';

import React, { useState, useMemo } from 'react';
import { useInvoices } from '../hooks/useInvoices';
import { useDeliveries } from '../hooks/useDeliveries';
import { useToast } from '../hooks/useToast';

interface QuickActionsSectionsProps {
  className?: string;
}

export default function QuickActionsSections({ className = '' }: QuickActionsSectionsProps) {
  const { invoices, getInvoicesWithoutDelivery } = useInvoices();
  const { createDeliveryFromInvoice } = useDeliveries();
  const { addToast } = useToast();
  const [isCreatingDelivery, setIsCreatingDelivery] = useState<string | null>(null);

  // Factures payées sans livraison
  const paidInvoicesWithoutDelivery = useMemo(() => {
    return getInvoicesWithoutDelivery();
  }, [getInvoicesWithoutDelivery]);

  // Factures urgentes non payées (plus de 30 jours)
  const urgentInvoices = useMemo(() => {
    if (!invoices) return [];
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return invoices.filter(invoice => 
      invoice.status === 'open' && 
      new Date(invoice.created_at) < thirtyDaysAgo
    );
  }, [invoices]);

  // Créer une livraison à partir d'une facture
  const handleCreateDelivery = async (invoiceId: string) => {
    try {
      setIsCreatingDelivery(invoiceId);
      
      const invoice = invoices?.find(inv => inv.id === invoiceId);
      if (!invoice) throw new Error('Facture introuvable');

      // Générer une référence de livraison
      const deliveryRef = `DEL-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      const deliveryData = {
        reference: deliveryRef,
        status: 'pending',
        stripe_invoice_ref_id: invoiceId,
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
  };

  // Envoyer un rappel de paiement
  const handleSendReminder = async (invoiceId: string) => {
    try {
      const invoice = invoices?.find(inv => inv.id === invoiceId);
      if (!invoice) throw new Error('Facture introuvable');

      // Simuler l'envoi d'un email de rappel
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      addToast('success', `Rappel envoyé pour la facture ${invoice.number}`);
    } catch (error) {
      console.error('Erreur lors de l\'envoi du rappel:', error);
      addToast('error', 'Erreur lors de l\'envoi du rappel');
    }
  };

  const formatCurrency = (amount: number, currency: string = 'eur') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Section : Factures payées sans livraison */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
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
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {paidInvoicesWithoutDelivery.slice(0, 5).map(invoice => (
              <div
                key={invoice.id}
                className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                    {invoice.number?.charAt(invoice.number.length - 1) || 'N/A'}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {invoice.number || 'N/A'}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {invoice.customer || 'N/A'} • {formatCurrency(invoice.total, invoice.currency)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Payée le {invoice.paid_at ? formatDate(invoice.paid_at) : 'N/A'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleCreateDelivery(invoice.id)}
                  disabled={isCreatingDelivery === invoice.id}
                  className="px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreatingDelivery === invoice.id ? 'Création...' : 'Créer livraison'}
                </button>
              </div>
            ))}
            {paidInvoicesWithoutDelivery.length > 5 && (
              <div className="text-center py-2">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  +{paidInvoicesWithoutDelivery.length - 5} autres factures
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-4xl mb-3 opacity-50">✅</div>
            <p className="text-slate-600 dark:text-slate-400">
              Toutes les factures payées ont une livraison
            </p>
          </div>
        )}
      </div>

      {/* Section : Factures urgentes non payées */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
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
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {urgentInvoices.slice(0, 5).map(invoice => {
              const daysOverdue = Math.floor(
                (new Date().getTime() - new Date(invoice.created_at).getTime()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-200 dark:border-red-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                      {invoice.number?.charAt(invoice.number.length - 1) || 'N/A'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {invoice.number || 'N/A'}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {invoice.customer || 'N/A'} • {formatCurrency(invoice.total, invoice.currency)}
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                        En retard de {daysOverdue} jour{daysOverdue > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSendReminder(invoice.id)}
                    className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Envoyer rappel
                  </button>
                </div>
              );
            })}
            {urgentInvoices.length > 5 && (
              <div className="text-center py-2">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  +{urgentInvoices.length - 5} autres factures urgentes
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-4xl mb-3 opacity-50">✅</div>
            <p className="text-slate-600 dark:text-slate-400">
              Aucune facture urgente en attente
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
