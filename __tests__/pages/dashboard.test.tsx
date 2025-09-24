import { render, screen } from '@testing-library/react';
import DashboardPage from '../../app/(app)/dashboard/page';

// Mock the components to avoid complex dependencies
jest.mock('../../app/(app)/components/PageLayout', () => {
  return function MockPageLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="page-layout">{children}</div>;
  };
});

jest.mock('../../app/(app)/components/KpiCard', () => {
  return function MockKpiCard({ label, value, icon }: any) {
    return (
      <div data-testid="kpi-card">
        <span>{icon}</span>
        <span>{value}</span>
        <span>{label}</span>
      </div>
    );
  };
});

describe('DashboardPage', () => {
  it('renders dashboard title', () => {
    render(<DashboardPage />);
    expect(screen.getByTestId('page-layout')).toBeInTheDocument();
  });

  it('renders KPI cards', async () => {
    render(<DashboardPage />);

    // Wait for the component to load
    const kpiCards = await screen.findAllByTestId('kpi-card');
    expect(kpiCards).toHaveLength(4); // 4 KPIs defined in the component
  });

  it('renders today tasks section', () => {
    render(<DashboardPage />);
    expect(screen.getByText("À faire aujourd'hui")).toBeInTheDocument();
  });

  it('renders recent activity section', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Activité récente')).toBeInTheDocument();
  });

  it('displays task items', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Vérifier les livraisons en attente')).toBeInTheDocument();
    expect(screen.getByText('Relancer factures ouvertes')).toBeInTheDocument();
    expect(screen.getByText('Mettre à jour le catalogue')).toBeInTheDocument();
  });

  it('displays activity items', () => {
    render(<DashboardPage />);
    expect(screen.getByText('Nouvelle facture créée')).toBeInTheDocument();
    expect(screen.getByText('Livraison mise à jour')).toBeInTheDocument();
    expect(screen.getByText('Client ajouté')).toBeInTheDocument();
  });
});
