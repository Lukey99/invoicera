import { ReactNode } from 'react';
import { AuthGuard } from '@/lib/auth/mock-auth';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-dvh grid grid-rows-[3.5rem_1fr]">
        <header className="border-b border-[hsl(var(--border))] flex items-center px-4 justify-between">
          <div className="font-semibold">Invoicera</div>
          <nav className="flex items-center gap-4 text-sm text-[hsl(var(--muted-foreground))]">
            <a href="/dashboard">Dashboard</a>
            <a href="/stripe/invoices">Factures</a>
            <a href="/deliveries">Livraisons</a>
            <a href="/clients">Clients</a>
            <a href="/catalog">Catalogue</a>
            <a href="/settings">Paramètres</a>
          </nav>
        </header>
        <main className="p-4">{children}</main>
      </div>
    </AuthGuard>
  );
}
