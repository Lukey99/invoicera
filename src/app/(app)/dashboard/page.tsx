import { apiGet } from '@/lib/api/client';

type KPI = { label: string; value: string };

async function getKpis(): Promise<KPI[]> {
  // Mock: dérivé des invoices/deliveries MSW
  const inv = await apiGet<{ data: any[]; total: number }>('/api/stripe/invoices');
  const del = await apiGet<{ data: any[] }>('/api/deliveries');
  const paid = inv.data.filter(i => i.status === 'paid').length;
  const open = inv.data.filter(i => i.status === 'open').length;
  const toProcess = del.data.filter(d => d.status !== 'delivered').length;
  return [
    { label: 'Factures payées', value: String(paid) },
    { label: 'Factures ouvertes', value: String(open) },
    { label: 'Livraisons à traiter', value: String(toProcess) },
  ];
}

export default async function DashboardPage() {
  const kpis = await getKpis();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <section className="grid gap-4 grid-cols-1 md:grid-cols-3">
        {kpis.map(k => (
          <div key={k.label} className="card p-4">
            <div className="text-sm text-[hsl(var(--muted-foreground))]">{k.label}</div>
            <div className="text-2xl font-bold">{k.value}</div>
          </div>
        ))}
      </section>
      <section>
        <div className="card p-4">
          <h2 className="font-medium mb-2">À faire aujourd’hui</h2>
          <ul className="list-disc pl-6 text-sm text-[hsl(var(--muted-foreground))]">
            <li>Vérifier les livraisons en attente</li>
            <li>Relancer factures ouvertes</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
