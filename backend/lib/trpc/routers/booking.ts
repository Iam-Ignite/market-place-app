import { z } from 'zod';
import { router, protectedProcedure, providerProcedure, customerProcedure } from '../trpc';
import { Booking, ServiceProvider, Notification, Review } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';

export const bookingRouter = router({
  // Create booking (customer only)
  create: customerProcedure
    .input(
      z.object({
        providerId: z.string(),
        serviceId: z.string(),
        serviceName: z.string(),
        date: z.date(),
        timeSlot: z.string(),
        totalPrice: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const booking = await Booking.create({
        customerId: ctx.user.userId,
        providerId: input.providerId,
        serviceId: input.serviceId,
        serviceName: input.serviceName,
        date: input.date,
        timeSlot: input.timeSlot,
        totalPrice: input.totalPrice,
        status: 'pending',
      });

      // Create notification for provider
      const provider = await ServiceProvider.findById(input.providerId).populate('userId');
      if (provider) {
        await Notification.create({
          userId: (provider.userId as any)._id,
          type: 'booking',
          title: 'New Booking Request',
          body: `You have a new booking request for ${input.serviceName}`,
          data: { bookingId: booking._id.toString() },
        });
      }

      return {
        id: booking._id.toString(),
        status: booking.status,
      };
    }),

  // Update booking status
  updateStatus: providerProcedure
    .input(
      z.object({
        bookingId: z.string(),
        status: z.enum(['accepted', 'declined', 'completed']),
        declineReason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const booking = await Booking.findById(input.bookingId).populate('providerId');

      if (!booking) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      }

      // Check if provider owns this booking
      const provider = await ServiceProvider.findOne({ userId: ctx.user.userId });
      if (!provider || provider._id.toString() !== booking.providerId.toString()) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
      }

      booking.status = input.status;
      if (input.declineReason) {
        booking.declineReason = input.declineReason;
      }
      await booking.save();

      // Create notification for customer
      await Notification.create({
        userId: booking.customerId,
        type: 'booking',
        title: `Booking ${input.status}`,
        body:
          input.status === 'accepted'
            ? 'Your booking has been accepted!'
            : input.status === 'declined'
            ? `Your booking was declined${input.declineReason ? `: ${input.declineReason}` : ''}`
            : 'Your booking has been completed',
        data: { bookingId: booking._id.toString() },
      });

      return {
        id: booking._id.toString(),
        status: booking.status,
      };
    }),

  // Cancel booking (customer only)
  cancel: customerProcedure.input(z.object({ bookingId: z.string() })).mutation(async ({ ctx, input }) => {
    const booking = await Booking.findById(input.bookingId);

    if (!booking) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
    }

    if (booking.customerId.toString() !== ctx.user.userId) {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Notify provider
    const provider = await ServiceProvider.findById(booking.providerId);
    if (provider) {
      await Notification.create({
        userId: provider.userId,
        type: 'booking',
        title: 'Booking Cancelled',
        body: 'A customer has cancelled their booking',
        data: { bookingId: booking._id.toString() },
      });
    }

    return { success: true };
  }),

  // Get customer bookings
  getMyBookings: customerProcedure
    .input(
      z.object({
        status: z.enum(['pending', 'accepted', 'declined', 'completed', 'cancelled']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const query: any = { customerId: ctx.user.userId };
      if (input.status) {
        query.status = input.status;
      }

      const bookings = await Booking.find(query)
        .populate('providerId', 'businessName photos address contactNumber userId')
        .sort({ createdAt: -1 });

      // Get all booking IDs to check for reviews
      const bookingIds = bookings.map((b) => b._id);
      const reviews = await Review.find({ bookingId: { $in: bookingIds } }).select('bookingId');
      const reviewedBookingIds = new Set(reviews.map((r) => r.bookingId.toString()));

      return {
        bookings: bookings.map((booking) => ({
          id: booking._id.toString(),
          provider: {
            id: (booking.providerId as any)._id.toString(),
            userId: (booking.providerId as any).userId.toString(),
            businessName: (booking.providerId as any).businessName,
            photo: (booking.providerId as any).photos[0],
            address: (booking.providerId as any).address,
            contactNumber: (booking.providerId as any).contactNumber,
          },
          serviceName: booking.serviceName,
          date: booking.date,
          timeSlot: booking.timeSlot,
          status: booking.status,
          totalPrice: booking.totalPrice,
          declineReason: booking.declineReason,
          notes: booking.notes,
          hasReview: reviewedBookingIds.has(booking._id.toString()),
          createdAt: booking.createdAt,
        })),
      };
    }),

  // Get provider bookings
  getProviderBookings: providerProcedure
    .input(
      z.object({
        status: z.enum(['pending', 'accepted', 'declined', 'completed', 'cancelled']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const provider = await ServiceProvider.findOne({ userId: ctx.user.userId });
      if (!provider) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider profile not found' });
      }

      const query: any = { providerId: provider._id };
      if (input.status) {
        query.status = input.status;
      }

      const bookings = await Booking.find(query)
        .populate('customerId', 'name avatar phone')
        .sort({ createdAt: -1 });

      return bookings.map((booking) => ({
        id: booking._id.toString(),
        customer: {
          id: (booking.customerId as any)._id.toString(),
          name: (booking.customerId as any).name,
          avatar: (booking.customerId as any).avatar,
          phone: (booking.customerId as any).phone,
        },
        serviceName: booking.serviceName,
        date: booking.date,
        timeSlot: booking.timeSlot,
        status: booking.status,
        totalPrice: booking.totalPrice,
        createdAt: booking.createdAt,
      }));
    }),

  // Get booking by ID
  getById: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const booking = await Booking.findById(input.id)
      .populate('customerId', 'name avatar phone')
      .populate('providerId', 'businessName photos address contactNumber location userId');

    if (!booking) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
    }

    // Check authorization
    const isCustomer = booking.customerId.toString() === ctx.user.userId;
    const provider = await ServiceProvider.findOne({ userId: ctx.user.userId });
    const isProvider = provider && provider._id.toString() === booking.providerId.toString();

    if (!isCustomer && !isProvider) {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
    }

    return {
      id: booking._id.toString(),
      customer: {
        id: (booking.customerId as any)._id.toString(),
        name: (booking.customerId as any).name,
        avatar: (booking.customerId as any).avatar,
        phone: (booking.customerId as any).phone,
      },
      provider: {
        id: (booking.providerId as any)._id.toString(),
        userId: (booking.providerId as any).userId.toString(),
        businessName: (booking.providerId as any).businessName,
        photos: (booking.providerId as any).photos || [],
        address: (booking.providerId as any).address,
        contactNumber: (booking.providerId as any).contactNumber,
        location: (booking.providerId as any).location,
      },
      serviceName: booking.serviceName,
      date: booking.date,
      timeSlot: booking.timeSlot,
      status: booking.status,
      totalPrice: booking.totalPrice,
      declineReason: booking.declineReason,
      notes: booking.notes,
      createdAt: booking.createdAt.toISOString(),
      updatedAt: booking.updatedAt.toISOString(),
    };
  }),
});
