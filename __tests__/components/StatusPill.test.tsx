import { render, screen } from '@testing-library/react';
import StatusPill from '../../app/(app)/components/StatusPill';

describe('StatusPill', () => {
  it('renders with correct text', () => {
    render(<StatusPill status="paid" />);
    expect(screen.getByText('paid')).toBeInTheDocument();
  });

  it('applies correct styles for paid status', () => {
    render(<StatusPill status="paid" />);
    const element = screen.getByText('paid');
    expect(element).toHaveClass('bg-emerald-500/15', 'text-emerald-700');
  });

  it('applies correct styles for open status', () => {
    render(<StatusPill status="open" />);
    const element = screen.getByText('open');
    expect(element).toHaveClass('bg-amber-500/15', 'text-amber-700');
  });

  it('applies correct styles for pending status', () => {
    render(<StatusPill status="pending" />);
    const element = screen.getByText('pending');
    expect(element).toHaveClass('bg-sky-500/15', 'text-sky-700');
  });

  it('applies default styles for unknown status', () => {
    render(<StatusPill status="unknown" />);
    const element = screen.getByText('unknown');
    expect(element).toHaveClass('bg-gray-500/15', 'text-gray-700');
  });

  it('applies custom className', () => {
    render(<StatusPill status="paid" className="custom-class" />);
    const element = screen.getByText('paid');
    expect(element).toHaveClass('custom-class');
  });
});
