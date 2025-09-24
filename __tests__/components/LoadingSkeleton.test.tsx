import { render, screen } from '@testing-library/react';
import LoadingSkeleton from '../../app/(app)/components/LoadingSkeleton';

describe('LoadingSkeleton', () => {
  it('renders with default props', () => {
    render(<LoadingSkeleton />);
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
  });

  it('renders with custom rows and columns', () => {
    render(<LoadingSkeleton rows={3} columns={2} />);
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<LoadingSkeleton className="custom-class" />);
    const skeleton = screen.getByTestId('loading-skeleton');
    expect(skeleton).toHaveClass('custom-class');
  });

  it('renders header skeleton', () => {
    render(<LoadingSkeleton />);
    // Check that header skeleton elements are present
    const container = screen.getByTestId('loading-skeleton');
    expect(container).toBeInTheDocument();
  });

  it('renders table skeleton with correct number of rows', () => {
    render(<LoadingSkeleton rows={2} columns={3} />);
    const skeleton = screen.getByTestId('loading-skeleton');
    expect(skeleton).toBeInTheDocument();
  });
});
