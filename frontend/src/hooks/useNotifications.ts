import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { NotificationService } from '@/src/services/notificationService';

export function useNotifications() {
  const router = useRouter();
  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();

  useEffect(() => {
    // Request permissions when hook is mounted
    NotificationService.requestPermissions();

    // Listen for notifications received while app is in foreground
    notificationListener.current = NotificationService.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received in foreground:', notification);
        // You can show a custom in-app notification here if desired
      }
    );

    // Listen for user tapping on notifications
    responseListener.current = NotificationService.addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data;

      // Navigate to appropriate screen based on notification type
      if (data.type === 'order' && data.orderId) {
        router.push(`/order/${data.orderId}`);
      } else if (data.type === 'booking' && data.bookingId) {
        router.push(`/booking/${data.bookingId}`);
      }
    });

    // Cleanup listeners on unmount
    return () => {
      if (notificationListener.current) {
        NotificationService.removeNotificationListener(notificationListener.current);
      }
      if (responseListener.current) {
        NotificationService.removeNotificationListener(responseListener.current);
      }
    };
  }, [router]);

  return {
    sendNotification: NotificationService.sendNotification,
    notifyOrderStatusChange: NotificationService.notifyOrderStatusChange,
    notifyOrderPlaced: NotificationService.notifyOrderPlaced,
    notifyPaymentSuccess: NotificationService.notifyPaymentSuccess,
    notifyPaymentFailed: NotificationService.notifyPaymentFailed,
    requestPermissions: NotificationService.requestPermissions,
    getBadgeCount: NotificationService.getBadgeCount,
    setBadgeCount: NotificationService.setBadgeCount,
    clearBadge: NotificationService.clearBadge,
  };
}
