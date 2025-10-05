// Mock pour useTableViewManager
export const useTableViewManager = () => {
  return {
    views: [],
    currentView: null,
    loading: false,
    error: null,
    createView: jest.fn(),
    updateView: jest.fn(),
    deleteView: jest.fn(),
    setCurrentView: jest.fn(),
    fetchViews: jest.fn(),
  };
};
