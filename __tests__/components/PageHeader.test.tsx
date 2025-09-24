import { render, screen } from '@testing-library/react'
import PageHeader from '../../app/(app)/components/PageHeader'

describe('PageHeader', () => {
  it('renders title', () => {
    render(<PageHeader title="Test Title" />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(<PageHeader title="Test Title" description="Test description" />)
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('renders stats when provided', () => {
    render(
      <PageHeader
        title="Test Title"
        stats={{ label: 'items', value: 5 }}
      />
    )
    expect(screen.getByText('5 items')).toBeInTheDocument()
  })

  it('renders actions when provided', () => {
    render(
      <PageHeader
        title="Test Title"
        actions={<button>Test Action</button>}
      />
    )
    expect(screen.getByText('Test Action')).toBeInTheDocument()
  })

  it('accepts custom className prop', () => {
    // This test verifies the component accepts the className prop without errors
    render(<PageHeader title="Test Title" className="custom-class" />)
    expect(screen.getByText('Test Title')).toBeInTheDocument()
  })
})
