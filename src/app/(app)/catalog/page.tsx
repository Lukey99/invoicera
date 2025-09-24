import { apiGet } from '@/lib/api/client';

export default async function CatalogPage() {
  const data = await apiGet<{
    data: Array<{ id: string; name: string; unitPriceHT: number; vatRate: number }>;
  }>('/api/items');
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Catalogue</h1>
      <div className="card">
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-3">Nom</th>
              <th className="p-3">PU HT</th>
              <th className="p-3">TVA</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map(i => (
              <tr key={i.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-3">{i.name}</td>
                <td className="p-3">{(i.unitPriceHT / 100).toFixed(2)} €</td>
                <td className="p-3">{i.vatRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
