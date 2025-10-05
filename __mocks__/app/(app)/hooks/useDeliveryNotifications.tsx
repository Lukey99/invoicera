// Mock pour useDeliveryNotifications
export const useDeliveryNotifications = () => {
  return {
    notifications: [],
    loading: false,
    error: null,
    fetchNotifications: jest.fn(),
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
    deleteNotification: jest.fn(),
  };
};
