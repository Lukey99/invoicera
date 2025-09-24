'use client';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { StatusPill } from '@/components/app/StatusPill';

type Invoice = {
  id: string;
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
};

async function fetchInvoices(params: {
  q?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const url = new URL('/api/stripe/invoices', window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('failed');
  return (await res.json()) as { data: Invoice[]; total: number; page: number; pageSize: number };
}

export default function InvoicesPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { data, isLoading } = useQuery({
    queryKey: ['invoices', { q, status, page, pageSize }],
    queryFn: () => fetchInvoices({ q, status, page, pageSize }),
  });

  const totalPages = useMemo(() => (data ? Math.ceil(data.total / data.pageSize) : 1), [data]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Factures Stripe</h1>
      <div className="flex gap-2 items-center">
        <input
          aria-label="Recherche"
          placeholder="Rechercher..."
          className="h-9 px-3 rounded border border-[hsl(var(--border))] bg-transparent"
          value={q}
          onChange={e => {
            setPage(1);
            setQ(e.target.value);
          }}
        />
        <select
          aria-label="Filtre statut"
          className="h-9 px-3 rounded border border-[hsl(var(--border))] bg-transparent"
          value={status}
          onChange={e => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="">Tous statuts</option>
          <option value="open">open</option>
          <option value="paid">paid</option>
          <option value="void">void</option>
          <option value="uncollectible">uncollectible</option>
        </select>
      </div>
      <div className="card">
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-3">Numéro</th>
              <th className="p-3">Client</th>
              <th className="p-3">Total</th>
              <th className="p-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td className="p-3" colSpan={4}>
                  Chargement…
                </td>
              </tr>
            )}
            {data?.data.map(i => (
              <tr key={i.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-3">
                  <a
                    className="text-[hsl(var(--primary))] hover:underline"
                    href={`/stripe/invoices/${i.id}`}
                  >
                    {i.number ?? i.id}
                  </a>
                </td>
                <td className="p-3">{i.customer}</td>
                <td className="p-3">{(i.total / 100).toFixed(2)} €</td>
                <td className="p-3">
                  <StatusPill status={i.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="h-9 px-3 rounded border border-[hsl(var(--border))]"
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          Précédent
        </button>
        <span className="text-sm">
          Page {page} / {totalPages}
        </span>
        <button
          className="h-9 px-3 rounded border border-[hsl(var(--border))]"
          onClick={() => setPage(p => (data && page < totalPages ? p + 1 : p))}
          disabled={!data || page >= totalPages}
        >
          Suivant
        </button>
      </div>
    </div>
  );
}
