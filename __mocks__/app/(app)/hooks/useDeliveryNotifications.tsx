export default function useDeliveryNotifications() {
  return {
    deliveries: [],
    notifications: {
      pendingCount: 0,
      inTransitCount: 0,
      urgentCount: 0,
      totalCount: 0,
      notifications: [],
    },
    loading: false,
    updateDeliveryStatus: jest.fn(),
    createDelivery: jest.fn(),
  };
}
