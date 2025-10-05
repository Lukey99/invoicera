// Mock pour useTableData
export const useTableData = () => {
  return {
    data: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    filters: {},
    sorting: {},
    setFilters: jest.fn(),
    setSorting: jest.fn(),
    setPagination: jest.fn(),
    refetch: jest.fn(),
  };
};
