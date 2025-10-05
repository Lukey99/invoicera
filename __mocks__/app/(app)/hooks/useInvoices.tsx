// Mock pour useInvoices
export const useInvoices = () => {
  return {
    invoices: [],
    loading: false,
    error: null,
    fetchInvoices: jest.fn(),
    updateInvoice: jest.fn(),
    deleteInvoice: jest.fn(),
    getLargestPendingInvoices: jest.fn(() => []),
    getInvoicesDueSoon: jest.fn(() => []),
    getRecentlyPaidInvoices: jest.fn(() => []),
  };
};
