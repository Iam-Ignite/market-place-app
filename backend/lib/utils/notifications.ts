import Notification from '@/lib/db/models/Notification';
import { Types } from 'mongoose';

export interface CreateNotificationParams {
  userId: string | Types.ObjectId;
  type: 'booking' | 'order' | 'message' | 'review' | 'reminder';
  title: string;
  body: string;
  data?: Record<string, any>;
}

/**
 * Create a notification for a user
 */
export async function createNotification(params: CreateNotificationParams) {
  try {
    const notification = await Notification.create({
      userId: new Types.ObjectId(params.userId.toString()),
      type: params.type,
      title: params.title,
      body: params.body,
      data: params.data || {},
      read: false,
    });

    console.log(`✅ Notification created for user ${params.userId}: ${params.title}`);
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    // Don't throw - notifications are non-critical
    return null;
  }
}

/**
 * Send order status update notification to customer
 */
export async function notifyCustomerOrderStatus(
  customerId: string | Types.ObjectId,
  orderId: string,
  status: string,
  businessName: string
) {
  const statusMessages: Record<string, { title: string; body: string }> = {
    confirmed: {
      title: '✅ Order Confirmed',
      body: `${businessName} has confirmed your order. They're preparing it now!`,
    },
    preparing: {
      title: '👨‍🍳 Order Being Prepared',
      body: `${businessName} is preparing your order.`,
    },
    ready: {
      title: '✨ Order Ready',
      body: `Your order from ${businessName} is ready for pickup!`,
    },
    completed: {
      title: '🎉 Order Completed',
      body: `Your order from ${businessName} has been completed. Enjoy!`,
    },
    cancelled: {
      title: '❌ Order Cancelled',
      body: `Your order from ${businessName} has been cancelled.`,
    },
  };

  const message = statusMessages[status];
  if (!message) return null;

  return createNotification({
    userId: customerId,
    type: 'order',
    title: message.title,
    body: message.body,
    data: {
      orderId,
      status,
      businessName,
    },
  });
}

/**
 * Send order cancellation notification to provider
 */
export async function notifyProviderOrderCancelled(
  providerId: string | Types.ObjectId,
  orderId: string,
  customerName: string
) {
  return createNotification({
    userId: providerId,
    type: 'order',
    title: '🚫 Order Cancelled',
    body: `${customerName} has cancelled their order.`,
    data: {
      orderId,
      action: 'cancelled',
    },
  });
}

/**
 * Send payment received notification to provider
 */
export async function notifyProviderPaymentReceived(
  providerId: string | Types.ObjectId,
  orderId: string,
  amount: number,
  customerName: string
) {
  return createNotification({
    userId: providerId,
    type: 'order',
    title: '💰 Payment Received',
    body: `You received ₦${amount.toLocaleString()} from ${customerName}`,
    data: {
      orderId,
      amount,
      paymentStatus: 'paid',
    },
  });
}
