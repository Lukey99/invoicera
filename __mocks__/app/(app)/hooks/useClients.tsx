// Mock pour useClients
export const useClients = () => {
  return {
    clients: [],
    loading: false,
    error: null,
    fetchClients: jest.fn(),
    updateClient: jest.fn(),
    deleteClient: jest.fn(),
    createClient: jest.fn(),
  };
};
