export type DeliveryStatus = 'pending' | 'in_transit' | 'delivered';
export type StockStatus = 'in_stock' | 'out_of_stock';

export type DeliveryItem = {
  id: string;
  description: string;
  quantity: number;
  stockStatus: StockStatus;
  stripeProductRefId?: string;
  itemId?: string;
};

export type Delivery = {
  id: string;
  reference: string; // LIV-YYYY-xxxxx
  status: DeliveryStatus;
  stripeInvoiceRefId?: string;
  items: DeliveryItem[];
  updatedAt: string;
};

export const deliveries: Delivery[] = [
  {
    id: 'del_001',
    reference: 'LIV-2025-00001',
    status: 'pending',
    stripeInvoiceRefId: 'in_001',
    updatedAt: new Date().toISOString(),
    items: [
      {
        id: 'di_1',
        description: 'Tee-shirt Indigo S',
        quantity: 2,
        stockStatus: 'in_stock',
        stripeProductRefId: 'prod_ts',
      },
      {
        id: 'di_2',
        description: 'Pantalon Noir L',
        quantity: 1,
        stockStatus: 'out_of_stock',
        stripeProductRefId: 'prod_pn',
      },
    ],
  },
];

export function mutateDeliveryStatus(id: string, status: DeliveryStatus) {
  const d = deliveries.find(x => x.id === id);
  if (!d) return null;
  d.status = status;
  d.updatedAt = new Date().toISOString();
  return d;
}

export function mutateDeliveryItem(id: string, itemId: string, stockStatus: StockStatus) {
  const d = deliveries.find(x => x.id === id);
  if (!d) return null;
  const it = d.items.find(i => i.id === itemId);
  if (!it) return null;
  it.stockStatus = stockStatus;
  d.updatedAt = new Date().toISOString();
  return d;
}
