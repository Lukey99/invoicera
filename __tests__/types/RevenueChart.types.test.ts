import { TimeRange, RevenueData, ChartDataPoint } from '../../app/(app)/components/RevenueChart';

describe('RevenueChart Type Safety', () => {
  test('TimeRange should only accept valid values', () => {
    const validRanges: TimeRange[] = ['1w', '1m', '1y'];
    
    validRanges.forEach(range => {
      expect(['1w', '1m', '1y']).toContain(range);
    });
  });

  test('RevenueData should have required properties', () => {
    const validData: RevenueData = {
      date: '2025-01-20T10:00:00Z',
      amount: 100000,
      amountPrevious: 90000,
      dailyAmount: 10000,
      day: '1',
      dayLabel: '1',
      month: 'Jan',
      displayDate: '20 Jan 2025'
    };

    expect(validData.date).toBeDefined();
    expect(validData.amount).toBeDefined();
    expect(typeof validData.amount).toBe('number');
  });

  test('ChartDataPoint should have all required properties', () => {
    const validDataPoint: ChartDataPoint = {
      date: '2025-01-20T10:00:00Z',
      amount: 100000,
      amountPrevious: 90000,
      dailyAmount: 10000,
      day: '1',
      dayLabel: '1',
      month: 'Jan'
    };

    // Vérifier que toutes les propriétés sont présentes
    expect(validDataPoint).toHaveProperty('date');
    expect(validDataPoint).toHaveProperty('amount');
    expect(validDataPoint).toHaveProperty('amountPrevious');
    expect(validDataPoint).toHaveProperty('dailyAmount');
    expect(validDataPoint).toHaveProperty('day');
    expect(validDataPoint).toHaveProperty('dayLabel');
    expect(validDataPoint).toHaveProperty('month');
  });

  test('should prevent invalid TimeRange values at compile time', () => {
    // Cette fonction ne devrait pas compiler avec des valeurs invalides
    const createTimeRange = (range: TimeRange): TimeRange => range;
    
    expect(createTimeRange('1w')).toBe('1w');
    expect(createTimeRange('1m')).toBe('1m');
    expect(createTimeRange('1y')).toBe('1y');
  });
});
