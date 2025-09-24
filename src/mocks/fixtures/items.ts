export type Item = {
  id: string;
  name: string;
  sku?: string;
  unit?: string;
  unitPriceHT: number; // cents
  vatRate: number; // percent
};

export const items: Item[] = [
  {
    id: 'i_ts',
    name: 'Tee-shirt Indigo',
    sku: 'TS-IND',
    unit: 'unité',
    unitPriceHT: 3000,
    vatRate: 20,
  },
  {
    id: 'i_pn',
    name: 'Pantalon Noir',
    sku: 'PAN-NOIR',
    unit: 'unité',
    unitPriceHT: 6000,
    vatRate: 20,
  },
];
