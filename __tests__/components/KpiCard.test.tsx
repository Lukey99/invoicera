import { render, screen } from '@testing-library/react';
import KpiCard from '../../app/(app)/components/KpiCard';

describe('KpiCard', () => {
  const defaultProps = {
    label: 'Test Label',
    value: '100',
    icon: '💰',
    color: 'from-blue-500 to-purple-600',
  };

  it('renders with correct label and value', () => {
    render(<KpiCard {...defaultProps} />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders with correct icon', () => {
    render(<KpiCard {...defaultProps} />);
    expect(screen.getByText('💰')).toBeInTheDocument();
  });

  it('renders trend when provided', () => {
    render(<KpiCard {...defaultProps} trend="+10%" />);
    expect(screen.getByText('+10%')).toBeInTheDocument();
  });

  it('renders change when provided', () => {
    render(<KpiCard {...defaultProps} change="vs last month" />);
    expect(screen.getByText('vs last month')).toBeInTheDocument();
  });

  it('applies correct color classes', () => {
    render(<KpiCard {...defaultProps} />);
    const iconElement = screen.getByText('💰').closest('div');
    expect(iconElement).toHaveClass('from-blue-500', 'to-purple-600');
  });

  it('applies positive trend styling', () => {
    render(<KpiCard {...defaultProps} trend="+10%" />);
    const trendElement = screen.getByText('+10%');
    expect(trendElement).toHaveClass('bg-green-100', 'text-green-700');
  });

  it('applies negative trend styling', () => {
    render(<KpiCard {...defaultProps} trend="-5%" />);
    const trendElement = screen.getByText('-5%');
    expect(trendElement).toHaveClass('bg-red-100', 'text-red-700');
  });

  it('accepts custom className prop', () => {
    // This test verifies the component accepts the className prop without errors
    render(<KpiCard {...defaultProps} className="custom-class" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });
});
