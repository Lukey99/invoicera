import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import BackButton from '../../app/(app)/components/BackButton';

describe('BackButton', () => {
  it('renders back button with default label', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} />);

    expect(screen.getByText('Retour')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('renders with custom label', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} label="Custom Label" />);

    expect(screen.getByText('Custom Label')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} />);

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('has correct aria-label', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} label="Go Back" />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Go Back');
  });

  it('shows arrow icon', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} />);

    const button = screen.getByRole('button');
    const arrowIcon = button.querySelector('svg');
    expect(arrowIcon).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} className="custom-class" />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('has hover effects', () => {
    const handleClick = jest.fn();
    render(<BackButton onClick={handleClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('group');
    expect(button).toHaveClass('hover:bg-slate-100');
  });
});
