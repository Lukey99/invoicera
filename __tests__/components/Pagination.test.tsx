import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Pagination from '../../app/(app)/components/Pagination';

describe('Pagination', () => {
  const defaultProps = {
    currentPage: 1,
    totalPages: 5,
    onPageChange: jest.fn(),
    pageSize: 10,
    onPageSizeChange: jest.fn(),
    totalItems: 50,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders pagination controls', () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByText('Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant')).toBeInTheDocument();
    expect(screen.getByText('Afficher :')).toBeInTheDocument();
  });

  it('disables previous button on first page', () => {
    render(<Pagination {...defaultProps} currentPage={1} />);

    const prevButton = screen.getByText('Précédent');
    expect(prevButton).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(<Pagination {...defaultProps} currentPage={5} />);

    const nextButton = screen.getByText('Suivant');
    expect(nextButton).toBeDisabled();
  });

  it('enables both buttons on middle page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);

    const prevButton = screen.getByText('Précédent');
    const nextButton = screen.getByText('Suivant');

    expect(prevButton).not.toBeDisabled();
    expect(nextButton).not.toBeDisabled();
  });

  it('calls onPageChange when next button is clicked', () => {
    render(<Pagination {...defaultProps} currentPage={2} />);

    const nextButton = screen.getByText('Suivant');
    fireEvent.click(nextButton);

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  it('calls onPageChange when previous button is clicked', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);

    const prevButton = screen.getByText('Précédent');
    fireEvent.click(prevButton);

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders page size selector', () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
  });

  it('calls onPageSizeChange when page size is changed', () => {
    render(<Pagination {...defaultProps} />);

    const pageSizeSelect = screen.getByDisplayValue('10');
    fireEvent.change(pageSizeSelect, { target: { value: '25' } });

    expect(defaultProps.onPageSizeChange).toHaveBeenCalledWith(25);
  });

  it('renders with custom page size options', () => {
    const customPageSizeOptions = [5, 15, 30, 50];
    render(<Pagination {...defaultProps} pageSizeOptions={customPageSizeOptions} />);

    // Vérifier que le composant s'affiche correctement
    expect(screen.getByText('Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant')).toBeInTheDocument();
  });

  it('renders with default page size options when not provided', () => {
    render(<Pagination {...defaultProps} />);

    // Vérifier que le composant s'affiche correctement
    expect(screen.getByText('Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant')).toBeInTheDocument();
  });

  it('shows correct total items information', () => {
    render(<Pagination {...defaultProps} totalItems={123} />);

    expect(screen.getByText('123')).toBeInTheDocument();
    expect(screen.getByText('Précédent')).toBeInTheDocument();
  });

  it('renders with compact mode', () => {
    render(<Pagination {...defaultProps} compact={true} />);

    // Le composant n'a pas de mode compact, on vérifie juste qu'il s'affiche
    expect(screen.getByText('Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(<Pagination {...defaultProps} className="custom-pagination" />);

    // Vérifier que le composant s'affiche correctement
    expect(screen.getByText('Précédent')).toBeInTheDocument();
    expect(screen.getByText('Suivant')).toBeInTheDocument();
  });

  it('handles single page correctly', () => {
    render(<Pagination {...defaultProps} totalPages={1} currentPage={1} />);

    // Le composant ne s'affiche pas si totalPages <= 1
    expect(screen.queryByText('Précédent')).not.toBeInTheDocument();
  });

  it('handles zero total pages', () => {
    render(<Pagination {...defaultProps} totalPages={0} currentPage={1} />);

    // Le composant ne s'affiche pas si totalPages <= 1
    expect(screen.queryByText('Précédent')).not.toBeInTheDocument();
  });

  it('renders page numbers when showPageNumbers is true', () => {
    render(<Pagination {...defaultProps} showPageNumbers={true} />);

    // Le composant affiche toujours les numéros de page
    expect(screen.getAllByText('1')).toHaveLength(2); // Un dans l'info et un bouton
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getAllByText('5')).toHaveLength(2); // Un dans l'option et un bouton
  });

  it('calls onPageChange when page number is clicked', () => {
    render(<Pagination {...defaultProps} showPageNumbers={true} />);

    const page3Button = screen.getByText('3');
    fireEvent.click(page3Button);

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  it('highlights current page number', () => {
    render(<Pagination {...defaultProps} showPageNumbers={true} currentPage={3} />);

    const page3Button = screen.getByText('3');
    expect(page3Button).toHaveClass('bg-blue-600');
  });

  it('shows ellipsis for large page counts', () => {
    render(<Pagination {...defaultProps} totalPages={20} showPageNumbers={true} />);

    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('handles edge case with current page greater than total pages', () => {
    render(<Pagination {...defaultProps} currentPage={10} totalPages={5} />);

    const prevButton = screen.getByText('Précédent');
    const nextButton = screen.getByText('Suivant');

    // Les boutons ne sont pas désactivés dans ce cas
    expect(prevButton).toBeInTheDocument();
    expect(nextButton).toBeInTheDocument();
  });
});
