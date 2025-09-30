import { useMemo } from 'react';
import type { ChartColors } from '../types';

interface UseChartColorsProps {
  change: number;
}

export const useChartColors = ({ change }: UseChartColorsProps): ChartColors => {
  return useMemo(() => {
    if (change >= 0) {
      return {
        from: '#10B981',
        to: '#34D399',
        stroke: '#059669',
      };
    } else {
      return {
        from: '#EF4444',
        to: '#F87171',
        stroke: '#DC2626',
      };
    }
  }, [change]);
};
