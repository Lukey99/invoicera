'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusPill } from '@/components/app/StatusPill';

async function fetchDelivery(id: string) {
  const res = await fetch('/api/deliveries');
  const json = await res.json();
  return json.data.find((d: any) => d.id === id);
}

async function patchDeliveryItem(id: string, itemId: string, stockStatus: string) {
  const res = await fetch(`/api/deliveries/${id}/items/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stockStatus }),
  });
  if (!res.ok) throw new Error('failed');
  return await res.json();
}

export default function DeliveryDetailPage({ params }: { params: { id: string } }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['delivery', params.id],
    queryFn: () => fetchDelivery(params.id),
  });
  const mutation = useMutation({
    mutationFn: ({ itemId, stockStatus }: { itemId: string; stockStatus: string }) =>
      patchDeliveryItem(params.id, itemId, stockStatus),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['delivery', params.id] }),
  });

  if (!data) return <div>Chargement…</div>;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{data.reference}</h1>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">
            Dernière mise à jour {new Date(data.updatedAt).toLocaleString('fr-FR')}
          </div>
        </div>
        <StatusPill status={data.status} />
      </div>

      <div className="card p-4">
        <h2 className="font-medium mb-2">Articles</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-2">Désignation</th>
              <th className="p-2">Qté</th>
              <th className="p-2">Stock</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((it: any) => (
              <tr key={it.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-2">{it.description}</td>
                <td className="p-2">{it.quantity}</td>
                <td className="p-2">
                  <select
                    aria-label={`Changer stock ${it.description}`}
                    className="h-8 px-2 rounded border border-[hsl(var(--border))] bg-transparent"
                    value={it.stockStatus}
                    onChange={e => mutation.mutate({ itemId: it.id, stockStatus: e.target.value })}
                  >
                    <option value="in_stock">in_stock</option>
                    <option value="out_of_stock">out_of_stock</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
