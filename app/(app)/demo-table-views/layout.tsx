import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Invoicera - Démo Vues de table',
  description: 'Démonstration du système de vues de table',
};

export default function DemoTableViewsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
