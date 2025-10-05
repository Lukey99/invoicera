// Mock pour useDeliveries
export const useDeliveries = () => {
  return {
    deliveries: [],
    loading: false,
    error: null,
    fetchDeliveries: jest.fn(),
    updateDelivery: jest.fn(),
    deleteDelivery: jest.fn(),
    createDelivery: jest.fn(),
  };
};
