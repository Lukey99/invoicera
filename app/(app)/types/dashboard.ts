// Types pour le dashboard
export interface Metric {
  title: string;
  value: string;
  description: string;
  icon: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  iconBgClass: string;
  trend: {
    value: number;
    direction: 'up' | 'down';
  };
}

export interface DashboardMetrics {
  totalRevenue: number;
  paidInvoices: number;
  paymentRate: number;
  pendingInvoices: number;
  totalClients: number;
}

export interface Invoice {
  id: string;
  number: string | null;
  customer: string | null;
  total: number;
  currency: string;
  status: 'open' | 'paid' | 'void' | 'uncollectible';
  created_at: string | null;
  paid_at: string | null;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  created_at: string;
}

export interface RevenueData {
  date: string;
  amount: number;
  amountPrevious?: number;
  dailyAmount?: number;
  day?: string;
  dayLabel?: string;
  month?: string;
  displayDate?: string;
}

export interface DashboardState {
  loading: boolean;
  error: string | null;
  metrics: Metric[];
  revenueData: RevenueData[];
}
