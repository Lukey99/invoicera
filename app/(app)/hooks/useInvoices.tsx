'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { InvoiceService, Invoice } from '../lib/supabase/invoices';

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Données mockées pour la démonstration
  const getMockInvoices = (): Invoice[] => [
    {
      id: '1',
      number: 'INV-2025-001',
      status: 'open',
      customer: 'Acme Corporation',
      total: 250000, // 2500€
      currency: 'eur',
      created_at: '2025-01-10T10:30:00Z',
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567890',
      created_by: 'user1',
      updated_at: '2025-01-10T10:30:00Z',
    },
    {
      id: '2',
      number: 'INV-2025-002',
      status: 'open',
      customer: 'TechStart SAS',
      total: 180000, // 1800€
      currency: 'eur',
      created_at: '2025-01-15T14:20:00Z',
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567891',
      created_by: 'user1',
      updated_at: '2025-01-15T14:20:00Z',
    },
    {
      id: '3',
      number: 'INV-2025-003',
      status: 'paid',
      customer: 'Digital Agency Pro',
      total: 320000, // 3200€
      currency: 'eur',
      created_at: '2025-01-05T09:15:00Z',
      paid_at: '2025-01-20T16:45:00Z',
      delivery_id: 'del_001',
      stripe_invoice_id: 'in_1234567892',
      created_by: 'user1',
      updated_at: '2025-01-20T16:45:00Z',
    },
    {
      id: '4',
      number: 'INV-2025-004',
      status: 'open',
      customer: 'Startup Innovante',
      total: 95000, // 950€
      currency: 'eur',
      created_at: '2024-12-20T11:00:00Z', // Plus de 20 jours
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567893',
      created_by: 'user1',
      updated_at: '2024-12-20T11:00:00Z',
    },
    {
      id: '5',
      number: 'INV-2025-005',
      status: 'paid',
      customer: 'E-commerce Plus',
      total: 450000, // 4500€
      currency: 'eur',
      created_at: '2025-01-18T13:30:00Z',
      paid_at: '2025-01-22T10:15:00Z',
      delivery_id: null,
      stripe_invoice_id: 'in_1234567894',
      created_by: 'user1',
      updated_at: '2025-01-22T10:15:00Z',
    },
    {
      id: '6',
      number: 'INV-2025-006',
      status: 'open',
      customer: 'Consulting Expert',
      total: 750000, // 7500€
      currency: 'eur',
      created_at: '2025-01-12T16:45:00Z',
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567895',
      created_by: 'user1',
      updated_at: '2025-01-12T16:45:00Z',
    },
    {
      id: '7',
      number: 'INV-2025-007',
      status: 'paid',
      customer: 'Marketing Solutions',
      total: 125000, // 1250€
      currency: 'eur',
      created_at: '2025-01-19T08:30:00Z',
      paid_at: '2025-01-23T14:20:00Z',
      delivery_id: 'del_002',
      stripe_invoice_id: 'in_1234567896',
      created_by: 'user1',
      updated_at: '2025-01-23T14:20:00Z',
    },
    {
      id: '8',
      number: 'INV-2025-008',
      status: 'open',
      customer: 'Global Enterprise',
      total: 1200000, // 12000€
      currency: 'eur',
      created_at: '2024-12-15T12:00:00Z', // Plus de 20 jours
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567897',
      created_by: 'user1',
      updated_at: '2024-12-15T12:00:00Z',
    },
    {
      id: '9',
      number: 'INV-2025-009',
      status: 'paid',
      customer: 'Creative Studio',
      total: 280000, // 2800€
      currency: 'eur',
      created_at: '2025-01-21T15:10:00Z',
      paid_at: '2025-01-24T09:30:00Z',
      delivery_id: null,
      stripe_invoice_id: 'in_1234567898',
      created_by: 'user1',
      updated_at: '2025-01-24T09:30:00Z',
    },
    {
      id: '10',
      number: 'INV-2025-010',
      status: 'open',
      customer: 'Data Analytics Co',
      total: 380000, // 3800€
      currency: 'eur',
      created_at: '2025-01-08T14:25:00Z',
      paid_at: null,
      delivery_id: null,
      stripe_invoice_id: 'in_1234567899',
      created_by: 'user1',
      updated_at: '2025-01-08T14:25:00Z',
    },
    {
      id: '11',
      number: 'INV-2025-011',
      status: 'paid',
      customer: 'Tech Solutions',
      total: 320000, // 3200€
      currency: 'eur',
      created_at: '2025-01-20T10:15:00Z',
      paid_at: '2025-01-25T16:30:00Z',
      delivery_id: 'del_003',
      stripe_invoice_id: 'in_1234567900',
      created_by: 'user1',
      updated_at: '2025-01-25T16:30:00Z',
    },
    {
      id: '12',
      number: 'INV-2025-012',
      status: 'paid',
      customer: 'Digital Agency',
      total: 180000, // 1800€
      currency: 'eur',
      created_at: '2025-01-22T09:45:00Z',
      paid_at: '2025-01-26T11:20:00Z',
      delivery_id: 'del_004',
      stripe_invoice_id: 'in_1234567901',
      created_by: 'user1',
      updated_at: '2025-01-26T11:20:00Z',
    },
    {
      id: '13',
      number: 'INV-2025-013',
      status: 'paid',
      customer: 'Business Corp',
      total: 550000, // 5500€
      currency: 'eur',
      created_at: '2025-01-18T14:20:00Z',
      paid_at: '2025-01-24T13:45:00Z',
      delivery_id: 'del_005',
      stripe_invoice_id: 'in_1234567902',
      created_by: 'user1',
      updated_at: '2025-01-24T13:45:00Z',
    },
  ];

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError(null);

      // Pour le moment, utiliser directement les données mockées
      console.log('Chargement des données mockées pour les factures');
      setInvoices(getMockInvoices());

      // TODO: Réactiver quand la base de données sera configurée
      // const data = await InvoiceService.getAll();
      // if (!data || data.length === 0) {
      //   console.log('Utilisation des données mockées pour les factures');
      //   setInvoices(getMockInvoices());
      // } else {
      //   setInvoices(data);
      // }
    } catch (err) {
      console.log('Erreur lors du chargement, utilisation des données mockées:', err);
      setError(null);
      setInvoices(getMockInvoices());
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (
    id: string,
    updates: Partial<Omit<Invoice, 'id' | 'created_at' | 'updated_at'>>
  ) => {
    try {
      const updatedInvoice = await InvoiceService.update(id, updates);
      if (updatedInvoice) {
        setInvoices(prev => prev.map(inv => (inv.id === id ? updatedInvoice : inv)));
      }
      return updatedInvoice;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
      throw err;
    }
  };

  // ✅ MEILLEURE PRATIQUE: useCallback pour éviter les re-créations de fonctions
  const getInvoicesWithoutDelivery = useCallback(() => {
    return invoices.filter(invoice => invoice.status === 'paid' && !invoice.delivery_id);
  }, [invoices]);

  // Récupérer les plus grosses factures en attente de paiement
  const getLargestPendingInvoices = useCallback(
    (limit: number = 5) => {
      return invoices
        .filter(invoice => invoice.status === 'open')
        .sort((a, b) => b.total - a.total)
        .slice(0, limit);
    },
    [invoices]
  );

  // Récupérer les factures bientôt à échéance (créées il y a plus de 20 jours)
  const getInvoicesDueSoon = useCallback(
    (limit: number = 5) => {
      const twentyDaysAgo = new Date();
      twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

      return invoices
        .filter(invoice => {
          if (invoice.status !== 'open' || !invoice.created_at) return false;
          // Factures créées il y a plus de 20 jours (considérées comme bientôt à échéance)
          return new Date(invoice.created_at) < twentyDaysAgo;
        })
        .sort((a, b) => {
          if (!a.created_at || !b.created_at) return 0;
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        })
        .slice(0, limit);
    },
    [invoices]
  );

  // Récupérer les factures récemment payées
  const getRecentlyPaidInvoices = useCallback(
    (limit: number = 5) => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      return invoices
        .filter(
          invoice =>
            invoice.status === 'paid' && invoice.paid_at && new Date(invoice.paid_at) > sevenDaysAgo
        )
        .sort((a, b) => {
          const paidAtA = a.paid_at ? new Date(a.paid_at) : new Date(0);
          const paidAtB = b.paid_at ? new Date(b.paid_at) : new Date(0);
          return paidAtB.getTime() - paidAtA.getTime();
        })
        .slice(0, limit);
    },
    [invoices]
  );

  const refetch = () => {
    fetchInvoices();
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  return {
    invoices,
    loading,
    error,
    updateInvoice,
    getInvoicesWithoutDelivery,
    getLargestPendingInvoices,
    getInvoicesDueSoon,
    getRecentlyPaidInvoices,
    refetch,
  };
}
