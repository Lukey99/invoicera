// Mock pour useTableWithViews
export const useTableWithViews = () => {
  return {
    data: [],
    loading: false,
    error: null,
    views: [],
    currentView: null,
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
    createView: jest.fn(),
    updateView: jest.fn(),
    deleteView: jest.fn(),
    setCurrentView: jest.fn(),
    refetch: jest.fn(),
  };
};
