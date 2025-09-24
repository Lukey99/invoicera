import { render, screen } from '@testing-library/react'
import DataTable from '../../app/(app)/components/DataTable'

const mockData = [
  { id: 1, name: 'John', email: 'john@test.com' },
  { id: 2, name: 'Jane', email: 'jane@test.com' },
]

const mockColumns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
]

describe('DataTable', () => {
  it('renders data correctly', () => {
    render(<DataTable data={mockData} columns={mockColumns} />)
    
    expect(screen.getByText('John')).toBeInTheDocument()
    expect(screen.getByText('jane@test.com')).toBeInTheDocument()
    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Email')).toBeInTheDocument()
  })

  it('renders loading state', () => {
    render(<DataTable data={[]} columns={mockColumns} loading={true} />)
    // The loading state renders a LoadingSkeleton component, not text
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument()
  })

  it('renders empty state when no data', () => {
    render(
      <DataTable
        data={[]}
        columns={mockColumns}
        emptyState={{
          icon: '📦',
          title: 'No data',
          description: 'No items found',
        }}
      />
    )
    
    expect(screen.getByText('📦')).toBeInTheDocument()
    expect(screen.getByText('No data')).toBeInTheDocument()
    expect(screen.getByText('No items found')).toBeInTheDocument()
  })

  it('renders custom column content', () => {
    const customColumns = [
      {
        key: 'name',
        label: 'Name',
        render: (item: any) => <strong>{item.name.toUpperCase()}</strong>,
      },
    ]
    
    render(<DataTable data={mockData} columns={customColumns} />)
    expect(screen.getByText('JOHN')).toBeInTheDocument()
  })

  it('accepts custom className prop', () => {
    // This test verifies the component accepts the className prop without errors
    render(
      <DataTable
        data={mockData}
        columns={mockColumns}
        className="custom-table"
      />
    )
    
    expect(screen.getByRole('table')).toBeInTheDocument()
  })
})
