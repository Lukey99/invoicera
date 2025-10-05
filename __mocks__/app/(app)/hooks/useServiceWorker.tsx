// Mock pour useServiceWorker
export const useServiceWorker = () => {
  return {
    isSupported: true,
    isInstalled: false,
    isUpdated: false,
    registration: null,
    install: jest.fn(),
    uninstall: jest.fn(),
    update: jest.fn(),
  };
};
