export type StripeInvoice = {
  id: string; // in_*
  number?: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  customer?: string; // name/email summary
  subtotal: number; // cents
  total: number; // cents
  currency: string;
  lines: Array<{
    id: string;
    description?: string;
    productId?: string; // prod_*
    quantity?: number;
    unitAmount?: number; // cents
  }>;
};

export const invoices: StripeInvoice[] = [
  {
    id: 'in_001',
    number: 'F-2025-0001',
    status: 'paid',
    customer: 'Acme Corp',
    subtotal: 12000,
    total: 14400,
    currency: 'eur',
    lines: [
      {
        id: 'il_1',
        description: 'Tee-shirt Indigo S',
        productId: 'prod_ts',
        quantity: 2,
        unitAmount: 3000,
      },
      {
        id: 'il_2',
        description: 'Pantalon Noir L',
        productId: 'prod_pn',
        quantity: 1,
        unitAmount: 6000,
      },
    ],
  },
  {
    id: 'in_002',
    number: 'F-2025-0002',
    status: 'open',
    customer: 'Beta SARL',
    subtotal: 5000,
    total: 6000,
    currency: 'eur',
    lines: [
      { id: 'il_3', description: 'Casquette', productId: 'prod_cs', quantity: 1, unitAmount: 5000 },
    ],
  },
];

export function invoiceById(id: string) {
  return invoices.find(i => i.id === id);
}
