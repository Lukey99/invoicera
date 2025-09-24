import React, { memo } from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from './Table';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';

export interface Column<T> {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  render?: (item: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyState?: {
    icon: string;
    title: string;
    description: string;
    action?: {
      label: string;
      onClick: () => void;
    };
  };
  className?: string;
}

function DataTableComponent<T>({
  data,
  columns,
  loading = false,
  emptyState,
  className = '',
}: DataTableProps<T>) {
  if (loading) {
    return <LoadingSkeleton rows={5} columns={columns.length} className={className} />;
  }

  if (data.length === 0 && emptyState) {
    return (
      <div className={className}>
        <EmptyState {...emptyState} />
      </div>
    );
  }

  return (
    <Table className={className}>
      <TableHeader>
        <TableRow>
          {columns.map(column => (
            <TableHeaderCell key={column.key} align={column.align} className={column.width}>
              {column.label}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item, index) => (
          <TableRow key={index}>
            {columns.map(column => (
              <TableCell key={column.key} align={column.align}>
                {column.render
                  ? column.render(item)
                  : String((item as Record<string, unknown>)[column.key])}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export const DataTable = memo(DataTableComponent) as <T>(
  props: DataTableProps<T>
) => React.JSX.Element;

export default DataTable;
