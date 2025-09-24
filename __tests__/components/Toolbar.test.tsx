import { render, screen, fireEvent } from '@testing-library/react';
import Toolbar from '../../app/(app)/components/Toolbar';

describe('Toolbar', () => {
  it('renders search when provided', () => {
    const mockOnChange = jest.fn();
    render(
      <Toolbar
        search={{
          value: 'test',
          onChange: mockOnChange,
          placeholder: 'Search...',
          label: 'Search',
        }}
      />
    );

    expect(screen.getByText('Search')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
    expect(screen.getByDisplayValue('test')).toBeInTheDocument();
  });

  it('calls search onChange when typing', () => {
    const mockOnChange = jest.fn();
    render(
      <Toolbar
        search={{
          value: '',
          onChange: mockOnChange,
          placeholder: 'Search...',
        }}
      />
    );

    const input = screen.getByPlaceholderText('Search...');
    fireEvent.change(input, { target: { value: 'new search' } });
    expect(mockOnChange).toHaveBeenCalledWith('new search');
  });

  it('renders filters when provided', () => {
    const mockOnChange = jest.fn();
    render(
      <Toolbar
        filters={[
          {
            label: 'Status',
            value: 'active',
            onChange: mockOnChange,
            options: [
              { value: '', label: 'All' },
              { value: 'active', label: 'Active' },
            ],
          },
        ]}
      />
    );

    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Active')).toBeInTheDocument();
  });

  it('calls filter onChange when selecting option', () => {
    const mockOnChange = jest.fn();
    render(
      <Toolbar
        filters={[
          {
            label: 'Status',
            value: '',
            onChange: mockOnChange,
            options: [
              { value: '', label: 'All' },
              { value: 'active', label: 'Active' },
            ],
          },
        ]}
      />
    );

    const select = screen.getByDisplayValue('All');
    fireEvent.change(select, { target: { value: 'active' } });
    expect(mockOnChange).toHaveBeenCalledWith('active');
  });

  it('renders actions when provided', () => {
    render(<Toolbar actions={<button>Test Action</button>} />);
    expect(screen.getByText('Test Action')).toBeInTheDocument();
  });

  it('accepts custom className prop', () => {
    // This test verifies the component accepts the className prop without errors
    render(<Toolbar className="custom-class" />);
    expect(screen.getAllByRole('generic')[0]).toBeInTheDocument();
  });
});
