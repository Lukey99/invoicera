import { render, screen, fireEvent } from '@testing-library/react'
import EmptyState from '../../app/(app)/components/EmptyState'

describe('EmptyState', () => {
  const defaultProps = {
    icon: '📦',
    title: 'No items found',
    description: 'Try adjusting your filters',
  }

  it('renders with correct icon, title and description', () => {
    render(<EmptyState {...defaultProps} />)
    expect(screen.getByText('📦')).toBeInTheDocument()
    expect(screen.getByText('No items found')).toBeInTheDocument()
    expect(screen.getByText('Try adjusting your filters')).toBeInTheDocument()
  })

  it('renders action button when provided', () => {
    const mockAction = jest.fn()
    render(
      <EmptyState
        {...defaultProps}
        action={{ label: 'Add Item', onClick: mockAction }}
      />
    )
    
    const button = screen.getByText('Add Item')
    expect(button).toBeInTheDocument()
    
    fireEvent.click(button)
    expect(mockAction).toHaveBeenCalledTimes(1)
  })

  it('does not render action button when not provided', () => {
    render(<EmptyState {...defaultProps} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('applies custom className', () => {
    render(<EmptyState {...defaultProps} className="custom-class" />)
    const container = screen.getByText('No items found').closest('div')
    expect(container).toHaveClass('custom-class')
  })
})
