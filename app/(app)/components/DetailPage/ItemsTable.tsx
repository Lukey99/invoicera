import React from 'react';

interface TableColumn {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, item: any) => React.ReactNode;
}

interface ItemsTableProps {
  title: string;
  icon: string;
  columns: TableColumn[];
  items: any[];
  topBarColor?: string;
  className?: string;
}

export default function ItemsTable({
  title,
  icon,
  columns,
  items,
  topBarColor = 'from-purple-500 via-pink-500 to-rose-500',
  className = '',
}: ItemsTableProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl ${className}`}
    >
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${topBarColor}`}></div>

      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-xl text-white shadow-lg">
            {icon}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-600">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600">
              <tr>
                {columns.map((column, index) => (
                  <th
                    key={index}
                    className={`py-4 px-6 font-bold text-slate-700 dark:text-slate-300 text-lg text-${column.align || 'left'}`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr
                  key={index}
                  className={`border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${
                    index % 2 === 0
                      ? 'bg-white dark:bg-slate-800'
                      : 'bg-slate-50/50 dark:bg-slate-700/30'
                  }`}
                >
                  {columns.map((column, colIndex) => (
                    <td
                      key={colIndex}
                      className={`py-4 px-6 text-slate-900 dark:text-white ${
                        column.align === 'center'
                          ? 'text-center'
                          : column.align === 'right'
                            ? 'text-right'
                            : 'text-left'
                      }`}
                    >
                      {column.render ? column.render(item[column.key], item) : item[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
