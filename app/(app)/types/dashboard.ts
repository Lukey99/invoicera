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
  number?: string;
  status: string;
  customer?: string;
  total: number;
  currency: string;
  created_at?: string;
  paid_at?: string | null;
  delivery_id?: string | null;
  stripe_invoice_id?: string;
  created_by?: string;
  updated_at?: string;
  hosted_invoice_url?: string;
  invoice_pdf?: string | null;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  type?: string;
  category?: string;
  total_orders: number;
  total_value: number;
  last_order_date?: string;
  status: string;
  city?: string;
  country?: string;
  created_at?: string;
  updated_at?: string;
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
