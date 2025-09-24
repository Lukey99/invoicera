'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusPill } from '@/components/app/StatusPill';

type Delivery = {
  id: string;
  reference: string;
  status: string;
  stripeInvoiceRefId?: string;
  updatedAt: string;
};

async function fetchDeliveries() {
  const res = await fetch('/api/deliveries');
  if (!res.ok) throw new Error('failed');
  return (await res.json()) as { data: Delivery[] };
}

async function patchDeliveryStatus(id: string, status: string) {
  const res = await fetch(`/api/deliveries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('failed');
  return await res.json();
}

export default function DeliveriesPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['deliveries'], queryFn: fetchDeliveries });
  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => patchDeliveryStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deliveries'] }),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Livraisons</h1>
      <div className="card">
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-3">Référence</th>
              <th className="p-3">Statut</th>
              <th className="p-3">Facture</th>
              <th className="p-3">Maj</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td className="p-3" colSpan={5}>
                  Chargement…
                </td>
              </tr>
            )}
            {data?.data.map(d => (
              <tr key={d.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-3">
                  <a
                    className="text-[hsl(var(--primary))] hover:underline"
                    href={`/deliveries/${d.id}`}
                  >
                    {d.reference}
                  </a>
                </td>
                <td className="p-3">
                  <StatusPill status={d.status} />
                </td>
                <td className="p-3">
                  {d.stripeInvoiceRefId ? (
                    <a href={`/stripe/invoices/${d.stripeInvoiceRefId}`}>{d.stripeInvoiceRefId}</a>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="p-3">{new Date(d.updatedAt).toLocaleString('fr-FR')}</td>
                <td className="p-3">
                  <select
                    aria-label={`Changer statut ${d.reference}`}
                    className="h-8 px-2 rounded border border-[hsl(var(--border))] bg-transparent"
                    value={d.status}
                    onChange={e => mutation.mutate({ id: d.id, status: e.target.value })}
                  >
                    <option value="pending">pending</option>
                    <option value="in_transit">in_transit</option>
                    <option value="delivered">delivered</option>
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
