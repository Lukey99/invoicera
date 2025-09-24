import { apiGet } from '@/lib/api/client';
import { StatusPill } from '@/components/app/StatusPill';

type Params = { params: { id: string } };

export default async function InvoiceDetailPage({ params }: Params) {
  const data = await apiGet<any>(`/api/stripe/invoices/${params.id}`);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Facture {data.number ?? data.id}</h1>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">Client: {data.customer}</div>
        </div>
        <StatusPill status={data.status} />
      </div>

      <div className="card p-4">
        <h2 className="font-medium mb-2">Lignes</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-2">Produit</th>
              <th className="p-2">Qté</th>
              <th className="p-2">PU</th>
              <th className="p-2">Montant</th>
            </tr>
          </thead>
          <tbody>
            {data.lines.map((l: any) => (
              <tr key={l.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-2">{l.description}</td>
                <td className="p-2">{l.quantity ?? 1}</td>
                <td className="p-2">{((l.unitAmount ?? 0) / 100).toFixed(2)} €</td>
                <td className="p-2">
                  {(((l.unitAmount ?? 0) * (l.quantity ?? 1)) / 100).toFixed(2)} €
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-4 flex gap-8">
        <div>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">Sous-total</div>
          <div className="font-semibold">{(data.subtotal / 100).toFixed(2)} €</div>
        </div>
        <div>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">Total</div>
          <div className="font-semibold">{(data.total / 100).toFixed(2)} €</div>
        </div>
      </div>
    </div>
  );
}
