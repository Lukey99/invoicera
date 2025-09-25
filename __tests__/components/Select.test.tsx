import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Select from '../../app/(app)/components/Select';

describe('Select', () => {
  it('renders select with options', () => {
    render(
      <Select>
        <option value="option1">Option 1</option>
        <option value="option2">Option 2</option>
      </Select>
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  it('renders with label', () => {
    render(
      <Select label="Test Label">
        <option value="option1">Option 1</option>
      </Select>
    );

    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('renders with error message', () => {
    render(
      <Select error="Test error">
        <option value="option1">Option 1</option>
      </Select>
    );

    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = jest.fn();
    render(
      <Select onChange={handleChange}>
        <option value="option1">Option 1</option>
        <option value="option2">Option 2</option>
      </Select>
    );

    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'option2' } });

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('applies custom className', () => {
    render(
      <Select className="custom-class">
        <option value="option1">Option 1</option>
      </Select>
    );

    expect(screen.getByRole('combobox').parentElement?.parentElement).toHaveClass('custom-class');
  });

  it('applies custom selectClassName', () => {
    render(
      <Select selectClassName="custom-select-class">
        <option value="option1">Option 1</option>
      </Select>
    );

    expect(screen.getByRole('combobox')).toHaveClass('custom-select-class');
  });

  it('shows custom arrow icon', () => {
    render(
      <Select>
        <option value="option1">Option 1</option>
      </Select>
    );

    // Vérifier que l'icône de flèche est présente
    const arrowIcon = screen.getByRole('combobox').parentElement?.querySelector('svg');
    expect(arrowIcon).toBeInTheDocument();
  });

  it('handles disabled state', () => {
    render(
      <Select disabled>
        <option value="option1">Option 1</option>
      </Select>
    );

    const select = screen.getByRole('combobox');
    expect(select).toBeDisabled();
  });
});
