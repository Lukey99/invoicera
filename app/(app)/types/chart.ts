// Types pour les graphiques
export interface ChartDataPoint {
  date: string;
  amount: number;
  amountPrevious: number;
  dailyAmount: number;
  day: string;
  dayLabel: string;
  month: string;
  pastAmount?: number | null;
  futureAmount?: number | null;
  pastAmountPrevious?: number | null;
  futureAmountPrevious?: number | null;
  isCurrentTime?: boolean;
  verticalLine?: number | null;
}

export interface ChartRevenueData {
  date: string;
  amount: number;
  amountPrevious?: number;
  dailyAmount?: number;
  day?: string;
  dayLabel?: string;
  month?: string;
  displayDate?: string;
}

export type TimeRange = '1w' | '1m' | '1y';

export interface RevenueChartProps {
  data: ChartRevenueData[];
  className?: string;
}

export interface ChartColors {
  from: string;
  to: string;
  stroke: string;
}

export interface TooltipData {
  active: boolean;
  payload?: Array<{
    payload: ChartDataPoint;
    value: number;
  }>;
  label: string;
}
