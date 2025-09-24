import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { Providers } from './providers';

export const metadata = {
  title: 'Invoicera',
  description: 'Suivi factures Stripe & livraisons (mock)',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="bg-bg text-fg">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
