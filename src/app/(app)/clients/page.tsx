import { apiGet } from '@/lib/api/client';

export default async function ClientsPage() {
  const data = await apiGet<{ data: Array<{ id: string; name: string; email?: string }> }>(
    '/api/clients'
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Clients</h1>
      <div className="card">
        <table className="w-full text-sm">
          <thead className="text-left text-[hsl(var(--muted-foreground))]">
            <tr>
              <th className="p-3">Nom</th>
              <th className="p-3">Email</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map(c => (
              <tr key={c.id} className="border-t border-[hsl(var(--border))]">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.email ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
