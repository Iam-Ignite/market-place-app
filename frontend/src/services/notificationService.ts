import { Platform } from 'react-native';

let Notifications: any = null;
let Device: any = null;

// Dynamically import expo-notifications only if available
try {
  Notifications = require('expo-notifications');
  Device = require('expo-device');

  // Configure notification handler
  if (Notifications) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }
} catch (error) {
  console.log('Notifications not available in this environment');
}

export interface NotificationData {
  orderId?: string;
  bookingId?: string;
  type: 'order' | 'booking' | 'message' | 'review' | 'reminder';
  [key: string]: any;
}

export class NotificationService {
  /**
   * Check if notifications are available
   */
  static isAvailable(): boolean {
    return Notifications !== null && Device !== null;
  }

  /**
   * Request notification permissions from the user
   */
  static async requestPermissions(): Promise<boolean> {
    if (!this.isAvailable()) {
      console.log('Notifications not available in this environment');
      return false;
    }

    if (!Device.isDevice) {
      console.log('Must use physical device for push notifications');
      return false;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push notification permissions');
        return false;
      }

      // Configure notification channel for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('orders', {
          name: 'Order Updates',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#3B82F6',
          sound: 'default',
          enableVibrate: true,
          showBadge: true,
        });

        await Notifications.setNotificationChannelAsync('general', {
          name: 'General Notifications',
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#3B82F6',
          sound: 'default',
        });
      }

      return true;
    } catch (error) {
      console.log('Error requesting notification permissions:', error);
      return false;
    }
  }

  /**
   * Schedule a local notification
   */
  static async scheduleNotification(
    title: string,
    body: string,
    data?: NotificationData,
    delay: number = 1 // seconds
  ): Promise<string> {
    if (!this.isAvailable()) {
      console.log('Notifications not available');
      return '';
    }

    try {
      const channelId = data?.type === 'order' ? 'orders' : 'general';

      return await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          ...(Platform.OS === 'android' && { channelId }),
        },
        trigger: {
          seconds: delay,
        },
      });
    } catch (error) {
      console.log('Error scheduling notification:', error);
      return '';
    }
  }

  /**
   * Send immediate local notification
   */
  static async sendNotification(
    title: string,
    body: string,
    data?: NotificationData
  ): Promise<string> {
    return this.scheduleNotification(title, body, data, 1);
  }

  /**
   * Cancel a scheduled notification
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.log('Error canceling notification:', error);
    }
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAllNotifications(): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.log('Error canceling all notifications:', error);
    }
  }

  /**
   * Get pending notifications
   */
  static async getPendingNotifications(): Promise<any[]> {
    if (!this.isAvailable()) return [];
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.log('Error getting pending notifications:', error);
      return [];
    }
  }

  /**
   * Order status change notification
   */
  static async notifyOrderStatusChange(
    orderId: string,
    status: string,
    providerName: string
  ): Promise<string> {
    const statusMessages: Record<string, { title: string; body: string }> = {
      confirmed: {
        title: 'Order Confirmed',
        body: `${providerName} has confirmed your order`,
      },
      preparing: {
        title: 'Order Being Prepared',
        body: `${providerName} is preparing your order`,
      },
      ready: {
        title: 'Order Ready',
        body: `Your order from ${providerName} is ready for pickup/delivery`,
      },
      completed: {
        title: 'Order Completed',
        body: `Your order from ${providerName} has been completed`,
      },
      cancelled: {
        title: 'Order Cancelled',
        body: `Your order from ${providerName} has been cancelled`,
      },
    };

    const message = statusMessages[status] || {
      title: 'Order Update',
      body: `Your order status has been updated to ${status}`,
    };

    return this.sendNotification(message.title, message.body, {
      type: 'order',
      orderId,
      status,
    });
  }

  /**
   * Order placed notification
   */
  static async notifyOrderPlaced(orderId: string, providerName: string): Promise<string> {
    return this.sendNotification(
      'Order Placed Successfully',
      `Your order from ${providerName} has been placed and is awaiting confirmation`,
      {
        type: 'order',
        orderId,
        status: 'pending',
      }
    );
  }

  /**
   * Payment success notification
   */
  static async notifyPaymentSuccess(orderId: string, amount: number): Promise<string> {
    return this.sendNotification(
      'Payment Successful',
      `Your payment of ₦${amount.toLocaleString()} has been processed successfully`,
      {
        type: 'order',
        orderId,
      }
    );
  }

  /**
   * Payment failed notification
   */
  static async notifyPaymentFailed(orderId: string): Promise<string> {
    return this.sendNotification(
      'Payment Failed',
      'Your payment could not be processed. Please try again.',
      {
        type: 'order',
        orderId,
      }
    );
  }

  /**
   * Add notification response listener
   */
  static addNotificationResponseListener(
    callback: (response: any) => void
  ): any {
    if (!this.isAvailable()) {
      return { remove: () => {} };
    }
    try {
      return Notifications.addNotificationResponseReceivedListener(callback);
    } catch (error) {
      console.log('Error adding notification response listener:', error);
      return { remove: () => {} };
    }
  }

  /**
   * Add notification received listener (for foreground notifications)
   */
  static addNotificationReceivedListener(
    callback: (notification: any) => void
  ): any {
    if (!this.isAvailable()) {
      return { remove: () => {} };
    }
    try {
      return Notifications.addNotificationReceivedListener(callback);
    } catch (error) {
      console.log('Error adding notification received listener:', error);
      return { remove: () => {} };
    }
  }

  /**
   * Remove notification listener
   */
  static removeNotificationListener(subscription: any): void {
    if (!this.isAvailable() || !subscription) return;
    try {
      subscription.remove();
    } catch (error) {
      console.log('Error removing notification listener:', error);
    }
  }

  /**
   * Get badge count
   */
  static async getBadgeCount(): Promise<number> {
    if (!this.isAvailable()) return 0;
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.log('Error getting badge count:', error);
      return 0;
    }
  }

  /**
   * Set badge count
   */
  static async setBadgeCount(count: number): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (error) {
      console.log('Error setting badge count:', error);
    }
  }

  /**
   * Clear badge
   */
  static async clearBadge(): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.log('Error clearing badge:', error);
    }
  }
}
