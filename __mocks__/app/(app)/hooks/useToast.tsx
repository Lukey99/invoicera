// Mock pour useToast
export const useToast = () => {
  return {
    toast: jest.fn(),
    toasts: [],
    dismiss: jest.fn(),
    promise: jest.fn(),
  };
};
