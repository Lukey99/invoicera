'use client';
import { useState, useEffect, useMemo } from 'react';
import PageLayout from '../components/PageLayout';
import DataTable from '../components/DataTable';

type Client = {
  id: string;
  name: string;
  email?: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    const mockClients: Client[] = [
      { id: 'c_1', name: 'Acme Corp', email: 'billing@acme.test' },
      { id: 'c_2', name: 'Beta SARL', email: 'contact@beta.test' },
      { id: 'c_3', name: 'Gamma Ltd', email: 'info@gamma.test' },
    ];
    setClients(mockClients);
    setLoading(false);
  }, []);

  const filteredClients = useMemo(
    () =>
      clients.filter(
        c => !q || c.name.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q)
      ),
    [clients, q]
  );

  const columns = useMemo(
    () => [
      {
        key: 'client',
        label: 'Client',
        width: 'flex-1',
        render: (client: Client) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {client.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-slate-900 dark:text-white font-medium">{client.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">ID: {client.id}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'contact',
        label: 'Contact',
        width: 'flex-1',
        render: (client: Client) => (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-600 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
              📧
            </div>
            <span className="text-slate-900 dark:text-white">{client.email ?? '—'}</span>
          </div>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'center' as const,
        width: 'w-24',
        render: () => (
          <div className="flex items-center justify-center gap-2">
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
              title="Modifier le client"
              aria-label="Modifier le client"
            >
              ✏️
            </button>
            <button
              className="inline-flex items-center justify-center w-8 h-8 text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-all"
              title="Voir les factures"
              aria-label="Voir les factures du client"
            >
              🧾
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <PageLayout
      title="Clients"
      description="Gérez votre base de clients"
      stats={{ label: 'client' + (clients.length > 1 ? 's' : ''), value: clients.length }}
      search={{ value: q, onChange: setQ, placeholder: 'Nom, email...', label: 'Rechercher' }}
      actions={
        <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl">
          + Nouveau client
        </button>
      }
    >
      <DataTable
        data={filteredClients}
        columns={columns}
        loading={loading}
        emptyState={{
          icon: '👥',
          title: 'Aucun client',
          description: 'Ajoutez votre premier client pour commencer',
          action: { label: 'Ajouter un client', onClick: () => console.log('Ajouter client') },
        }}
      />
    </PageLayout>
  );
}
