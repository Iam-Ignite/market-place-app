import { z } from 'zod';
import { router, protectedProcedure, customerProcedure } from '../trpc';
import Booking from '@/lib/db/models/Booking';
import ServiceProvider from '@/lib/db/models/ServiceProvider';
import Review from '@/lib/db/models/Review';
import User from '@/lib/db/models/User';
import { TRPCError } from '@trpc/server';
import { Types } from 'mongoose';
import { notifyCustomerOrderStatus, notifyProviderOrderCancelled } from '@/lib/utils/notifications';

export const orderRouter = router({
  // Create shop order from cart
  createOrder: protectedProcedure
    .input(
      z.object({
        providerId: z.string(),
        items: z.array(
          z.object({
            serviceId: z.string(),
            quantity: z.number().min(1),
          })
        ).min(1),
        notes: z.string().optional(),
        deliveryMethod: z.enum(['pickup', 'delivery']).optional(),
        contactPhone: z.string().optional(),
        deliveryAddress: z.object({
          street: z.string(),
          city: z.string(),
          state: z.string(),
          postalCode: z.string().optional(),
          landmark: z.string().optional(),
        }).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { providerId, items, notes, deliveryMethod, contactPhone, deliveryAddress } = input;

      console.log('=== CREATE ORDER START ===');
      console.log('createOrder - userId from context:', userId);
      console.log('createOrder - user role:', ctx.user.role);
      console.log('createOrder - providerId:', providerId);

      // Validate provider exists and is a shop
      const provider = await ServiceProvider.findById(providerId);
      if (!provider) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Provider not found',
        });
      }

      if (provider.serviceType !== 'shop') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Orders can only be placed with shop providers',
        });
      }

      // Build order items with pricing from provider's services
      const orderItems = [];
      let totalPrice = 0;

      for (const item of items) {
        const service = provider.services.find(
          (s) => s._id.toString() === item.serviceId
        );

        if (!service) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: `Service ${item.serviceId} not found`,
          });
        }

        const itemTotal = service.price * item.quantity;
        totalPrice += itemTotal;

        orderItems.push({
          serviceId: new Types.ObjectId(item.serviceId),
          serviceName: service.name,
          price: service.price,
          quantity: item.quantity,
        });
      }

      // Create booking as shop order
      const order = await Booking.create({
        customerId: new Types.ObjectId(userId),
        providerId: new Types.ObjectId(providerId),
        orderType: 'shop',
        items: orderItems,
        totalPrice,
        notes,
        status: 'pending',
        deliveryMethod: deliveryMethod || 'pickup',
        contactPhone,
        deliveryAddress,
        paymentStatus: 'pending',
      });

      console.log('createOrder - order created:', order._id.toString());
      console.log('createOrder - order.customerId:', order.customerId.toString());
      console.log('createOrder - customerId matches userId:', order.customerId.toString() === userId);
      console.log('=== CREATE ORDER END ===');

      return {
        orderId: order._id.toString(),
        status: order.status,
        totalPrice: order.totalPrice,
      };
    }),

  // Get customer's orders
  getMyOrders: protectedProcedure
    .input(
      z.object({
        status: z
          .enum(['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'])
          .optional(),
        limit: z.number().default(20),
        skip: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { status, limit, skip } = input;

      const query: any = {
        customerId: new Types.ObjectId(userId),
        orderType: 'shop',
      };

      if (status) {
        query.status = status;
      }

      const [orders, total] = await Promise.all([
        Booking.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('providerId', 'businessName address photos contactNumber')
          .lean(),
        Booking.countDocuments(query),
      ]);

      // Get all order IDs to check for reviews
      const orderIds = orders.map((o) => o._id);
      const reviews = await Review.find({ orderId: { $in: orderIds } }).select('orderId');
      const reviewedOrderIds = new Set(reviews.map((r) => r.orderId.toString()));

      return {
        orders: orders.map((order) => ({
          id: order._id.toString(),
          provider: {
            id: (order.providerId as any)._id.toString(),
            businessName: (order.providerId as any).businessName,
            address: (order.providerId as any).address,
            photo: (order.providerId as any).photos?.[0],
            contactNumber: (order.providerId as any).contactNumber,
          },
          items: order.items?.map((item) => ({
            serviceId: item.serviceId.toString(),
            serviceName: item.serviceName,
            price: item.price,
            quantity: item.quantity,
          })) || [],
          totalPrice: order.totalPrice,
          status: order.status,
          notes: order.notes,
          hasReview: reviewedOrderIds.has(order._id.toString()),
          createdAt: order.createdAt.toISOString(),
          updatedAt: order.updatedAt.toISOString(),
        })),
        total,
        hasMore: skip + orders.length < total,
      };
    }),

  // Get order by ID
  getOrderById: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId } = input;

      console.log('=== GET ORDER BY ID START ===');
      console.log('getOrderById - userId from context:', userId);
      console.log('getOrderById - user role:', ctx.user.role);
      console.log('getOrderById - orderId:', orderId);
      console.log('getOrderById - orderId type:', typeof orderId);
      console.log('getOrderById - orderId length:', orderId?.length);

      const order = await Booking.findById(orderId)
        .populate('providerId', 'businessName address photos contactNumber location userId')
        .lean();

      if (!order) {
        console.log('getOrderById - ORDER NOT FOUND IN DATABASE');
        console.log('=== GET ORDER BY ID END (NOT FOUND) ===');
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      console.log('getOrderById - order found successfully');
      console.log('getOrderById - order object:', JSON.stringify(order, null, 2));
      console.log('getOrderById - order.customerId exists:', !!order.customerId);
      console.log('getOrderById - order.customerId value:', order.customerId);
      console.log('getOrderById - order.orderType:', order.orderType);
      console.log('getOrderById - userId from context:', userId);

      // Check if customerId exists before calling toString
      if (!order.customerId) {
        console.log('getOrderById - ERROR: order.customerId is undefined/null');
        console.log('=== GET ORDER BY ID END (ERROR) ===');
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Order data is corrupted - missing customer ID',
        });
      }

      console.log('getOrderById - order.customerId:', order.customerId.toString());
      console.log('getOrderById - match:', order.customerId.toString() === userId);
      console.log('getOrderById - customerId type:', typeof order.customerId.toString());
      console.log('getOrderById - userId type:', typeof userId);

      // Check authorization
      if (order.customerId.toString() !== userId) {
        console.log('getOrderById - AUTHORIZATION FAILED');
        console.log('=== GET ORDER BY ID END (UNAUTHORIZED) ===');
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: `Not authorized to view this order. Customer ID: ${order.customerId.toString()}, User ID: ${userId}`,
        });
      }

      if (order.orderType !== 'shop') {
        console.log('getOrderById - INVALID ORDER TYPE');
        console.log('=== GET ORDER BY ID END (BAD REQUEST) ===');
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid order type',
        });
      }

      console.log('getOrderById - returning order successfully');
      console.log('getOrderById - order.providerId exists:', !!order.providerId);
      console.log('getOrderById - order.providerId type:', typeof order.providerId);
      console.log('=== GET ORDER BY ID END (SUCCESS) ===');

      // Check if provider was populated
      const provider = order.providerId as any;
      if (!provider || typeof provider === 'string') {
        console.log('getOrderById - ERROR: Provider not populated correctly');
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to load provider information',
        });
      }

      return {
        id: order._id.toString(),
        provider: {
          id: provider._id?.toString() || '',
          userId: provider.userId?.toString() || '',
          businessName: provider.businessName || '',
          address: provider.address || '',
          photos: provider.photos || [],
          contactNumber: provider.contactNumber || '',
          location: provider.location,
        },
        items: order.items?.map((item) => ({
          serviceId: item.serviceId.toString(),
          serviceName: item.serviceName,
          price: item.price,
          quantity: item.quantity,
        })) || [],
        totalPrice: order.totalPrice,
        status: order.status,
        notes: order.notes,
        deliveryMethod: order.deliveryMethod,
        deliveryAddress: order.deliveryAddress,
        contactPhone: order.contactPhone,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        paidAt: order.paidAt?.toISOString(),
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
      };
    }),

  // Get provider's orders (provider-only)
  getProviderOrders: protectedProcedure
    .input(
      z.object({
        providerId: z.string(),
        status: z
          .enum(['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'])
          .optional(),
        limit: z.number().default(20),
        skip: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { providerId, status, limit, skip } = input;

      // Verify provider ownership
      const provider = await ServiceProvider.findById(providerId);
      if (!provider) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Provider not found',
        });
      }

      if (provider.userId.toString() !== userId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to view these orders',
        });
      }

      const query: any = {
        providerId: new Types.ObjectId(providerId),
        orderType: 'shop',
      };

      if (status) {
        query.status = status;
      }

      const [orders, total] = await Promise.all([
        Booking.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('customerId', 'name phone avatar')
          .lean(),
        Booking.countDocuments(query),
      ]);

      return {
        orders: orders.map((order) => ({
          id: order._id.toString(),
          customer: {
            id: (order.customerId as any)._id.toString(),
            name: (order.customerId as any).name,
            phone: (order.customerId as any).phone,
            avatar: (order.customerId as any).avatar,
          },
          items: order.items?.map((item) => ({
            serviceId: item.serviceId.toString(),
            serviceName: item.serviceName,
            price: item.price,
            quantity: item.quantity,
          })) || [],
          totalPrice: order.totalPrice,
          status: order.status,
          notes: order.notes,
          createdAt: order.createdAt.toISOString(),
          updatedAt: order.updatedAt.toISOString(),
        })),
        total,
        hasMore: skip + orders.length < total,
      };
    }),

  // Update order status (provider-only)
  updateOrderStatus: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        status: z.enum(['confirmed', 'preparing', 'ready', 'completed', 'cancelled']),
        declineReason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId, status, declineReason } = input;

      const order = await Booking.findById(orderId).populate('providerId');
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Verify provider ownership
      const provider = order.providerId as any;
      if (provider.userId.toString() !== userId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to update this order',
        });
      }

      if (order.orderType !== 'shop') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid order type',
        });
      }

      // Validate status transitions
      const validTransitions: Record<string, string[]> = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['preparing', 'cancelled'],
        preparing: ['ready', 'cancelled'],
        ready: ['completed'],
        completed: [],
        cancelled: [],
      };

      const allowedStatuses = validTransitions[order.status];
      if (!allowedStatuses.includes(status)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Cannot transition from ${order.status} to ${status}`,
        });
      }

      order.status = status;
      if (declineReason && status === 'cancelled') {
        order.declineReason = declineReason;
      }

      await order.save();

      // Send notification to customer about status change
      await notifyCustomerOrderStatus(
        order.customerId,
        order._id.toString(),
        status,
        provider.businessName
      );

      return {
        orderId: order._id.toString(),
        status: order.status,
      };
    }),

  // Cancel order (customer)
  cancelOrder: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId } = input;

      const order = await Booking.findById(orderId);
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Verify customer ownership
      if (order.customerId.toString() !== userId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to cancel this order',
        });
      }

      if (order.orderType !== 'shop') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid order type',
        });
      }

      // Can only cancel if pending or confirmed
      if (!['pending', 'confirmed'].includes(order.status)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Cannot cancel order with status: ${order.status}`,
        });
      }

      order.status = 'cancelled';
      await order.save();

      // Get customer name and provider info for notifications
      const [customer, provider] = await Promise.all([
        User.findById(userId).select('name'),
        ServiceProvider.findById(order.providerId).select('userId'),
      ]);

      // Send notification to provider about cancellation
      if (provider && customer) {
        await notifyProviderOrderCancelled(
          provider.userId,
          order._id.toString(),
          customer.name
        );
      }

      return {
        orderId: order._id.toString(),
        status: order.status,
      };
    }),

  // Assign staff to order (provider-only)
  assignStaff: protectedProcedure
    .input(
      z.object({
        orderId: z.string(),
        staffId: z.string(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.userId;
      const { orderId, staffId, notes } = input;

      // Import models
      const { OrderAssignment } = await import('@/lib/db/models/OrderAssignment');
      const { Staff } = await import('@/lib/db/models/Staff');
      const { ServiceProvider } = await import('@/lib/db/models/ServiceProvider');

      const order = await Booking.findById(orderId).populate('providerId');
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Verify provider ownership
      const provider = await ServiceProvider.findOne({ userId });
      if (!provider || order.providerId.toString() !== provider._id.toString()) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to assign staff to this order',
        });
      }

      // Verify staff belongs to provider
      const staff = await Staff.findOne({ _id: staffId, providerId: provider._id });
      if (!staff) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Staff member not found',
        });
      }

      // Check if already assigned
      const existingAssignment = await OrderAssignment.findOne({ orderId, status: { $ne: 'cancelled' } });
      if (existingAssignment) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Order is already assigned to a staff member',
        });
      }

      // Create assignment
      const assignment = await OrderAssignment.create({
        orderId,
        staffId,
        providerId: provider._id,
        status: 'assigned',
        notes,
      });

      return {
        assignmentId: assignment._id.toString(),
        orderId: orderId,
        staffId: staffId,
        staffName: staff.name,
        status: assignment.status,
      };
    }),

  // Get order assignment (provider-only)
  getOrderAssignment: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.userId;

      // Import models
      const { OrderAssignment } = await import('@/lib/db/models/OrderAssignment');
      const { Staff } = await import('@/lib/db/models/Staff');
      const { ServiceProvider } = await import('@/lib/db/models/ServiceProvider');

      const order = await Booking.findById(input.orderId);
      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Verify provider ownership
      const provider = await ServiceProvider.findOne({ userId });
      if (!provider || order.providerId.toString() !== provider._id.toString()) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to view this order assignment',
        });
      }

      const assignment = await OrderAssignment.findOne({
        orderId: input.orderId,
        status: { $ne: 'cancelled' },
      }).populate('staffId');

      if (!assignment) {
        return null;
      }

      const staff = assignment.staffId as any;

      return {
        assignmentId: assignment._id.toString(),
        orderId: assignment.orderId.toString(),
        staff: {
          id: staff._id.toString(),
          name: staff.name,
          role: staff.role,
          phone: staff.phone,
        },
        status: assignment.status,
        assignedAt: assignment.assignedAt.toISOString(),
        pickedUpAt: assignment.pickedUpAt?.toISOString(),
        deliveredAt: assignment.deliveredAt?.toISOString(),
        notes: assignment.notes,
      };
    }),

  // Update assignment status (provider or staff)
  updateAssignmentStatus: protectedProcedure
    .input(
      z.object({
        assignmentId: z.string(),
        status: z.enum(['picked_up', 'in_transit', 'delivered', 'cancelled']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Import models
      const { OrderAssignment } = await import('@/lib/db/models/OrderAssignment');

      const assignment = await OrderAssignment.findById(input.assignmentId);
      if (!assignment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Assignment not found',
        });
      }

      // Update status
      assignment.status = input.status;
      if (input.status === 'picked_up' && !assignment.pickedUpAt) {
        assignment.pickedUpAt = new Date();
      }
      if (input.status === 'delivered' && !assignment.deliveredAt) {
        assignment.deliveredAt = new Date();
      }

      await assignment.save();

      return {
        assignmentId: assignment._id.toString(),
        status: assignment.status,
      };
    }),
});
