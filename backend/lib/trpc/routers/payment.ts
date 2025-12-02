import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import Booking from '@/lib/db/models/Booking';
import ServiceProvider from '@/lib/db/models/ServiceProvider';
import User from '@/lib/db/models/User';
import { TRPCError } from '@trpc/server';
import { notifyProviderPaymentReceived } from '@/lib/utils/notifications';
import { sendOrderConfirmationEmail } from '@/lib/utils/email';

// Paystack API configuration
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_API_URL = 'https://api.paystack.co';

export const paymentRouter = router({
  // Initialize payment transaction
  initializePayment: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId, email } = input;

      // Verify order exists and belongs to user
      const order = await Booking.findById(orderId);
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      if (order.customerId.toString() !== userId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to pay for this order',
        });
      }

      // Check if already paid
      if (order.paymentStatus === 'paid') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Order has already been paid',
        });
      }

      // Initialize Paystack transaction
      try {
        const response = await fetch(`${PAYSTACK_API_URL}/transaction/initialize`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            amount: order.totalPrice * 100, // Convert to kobo (Paystack uses smallest currency unit)
            reference: `ORDER_${orderId}_${Date.now()}`,
            metadata: {
              orderId: order._id.toString(),
              customerId: userId,
              orderType: 'shop',
            },
            callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/order/confirmation/${orderId}`,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.status) {
          throw new Error(data.message || 'Payment initialization failed');
        }

        return {
          authorizationUrl: data.data.authorization_url,
          accessCode: data.data.access_code,
          reference: data.data.reference,
        };
      } catch (error: any) {
        console.error('Paystack initialization error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Failed to initialize payment',
        });
      }
    }),

  // Verify payment transaction
  verifyPayment: protectedProcedure
    .input(
      z.object({
        reference: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { reference } = input;

      try {
        // Verify transaction with Paystack
        const response = await fetch(
          `${PAYSTACK_API_URL}/transaction/verify/${reference}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.status) {
          throw new Error(data.message || 'Payment verification failed');
        }

        const transaction = data.data;

        // Check if payment was successful
        if (transaction.status !== 'success') {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Payment was not successful',
          });
        }

        // Get order from metadata
        const orderId = transaction.metadata?.orderId;
        if (!orderId) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid payment reference',
          });
        }

        // Update order with payment information
        const order = await Booking.findById(orderId);
        if (!order) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Order not found',
          });
        }

        // Verify ownership
        if (order.customerId.toString() !== userId) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Not authorized',
          });
        }

        // Update payment status
        order.paymentStatus = 'paid';
        order.paymentReference = reference;
        order.paymentMethod = transaction.channel === 'card' ? 'card' : 'bank_transfer';
        order.paidAt = new Date();
        order.paymentAmount = transaction.amount / 100; // Convert from kobo to naira

        await order.save();

        // Get provider and customer info for notifications
        const [provider, customer] = await Promise.all([
          ServiceProvider.findById(order.providerId).populate('userId').select('businessName userId'),
          User.findById(userId).select('name email'),
        ]);

        // Send notification to provider about new paid order
        if (provider && customer) {
          await notifyProviderPaymentReceived(
            (provider as any).userId._id,
            order._id.toString(),
            order.paymentAmount,
            customer.name
          );

          // Send confirmation email to customer
          const orderItems = order.items
            ?.map((item) => `${item.serviceName} x${item.quantity} - ₦${item.price.toLocaleString()}`)
            .join('<br/>') || '';

          await sendOrderConfirmationEmail(
            customer.email,
            customer.name,
            order._id.toString(),
            provider.businessName,
            order.paymentAmount,
            orderItems
          );
        }

        return {
          orderId: order._id.toString(),
          paymentStatus: order.paymentStatus,
          amount: order.paymentAmount,
          paidAt: order.paidAt.toISOString(),
        };
      } catch (error: any) {
        console.error('Payment verification error:', error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Failed to verify payment',
        });
      }
    }),

  // Get payment status for an order
  getPaymentStatus: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId } = input;

      const order = await Booking.findById(orderId);
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Verify ownership
      if (order.customerId.toString() !== userId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to view this payment',
        });
      }

      return {
        orderId: order._id.toString(),
        paymentStatus: order.paymentStatus || 'pending',
        paymentMethod: order.paymentMethod,
        paymentReference: order.paymentReference,
        paymentAmount: order.paymentAmount,
        paidAt: order.paidAt?.toISOString(),
      };
    }),
});
