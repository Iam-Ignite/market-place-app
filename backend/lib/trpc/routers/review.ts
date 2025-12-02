import { z } from 'zod';
import { router, customerProcedure, publicProcedure, providerProcedure } from '../trpc';
import { Review, Booking, ServiceProvider, Notification } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';

export const reviewRouter = router({
  // Create review (customer only)
  create: customerProcedure
    .input(
      z.object({
        bookingId: z.string().optional(),
        orderId: z.string().optional(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
        photos: z.array(z.string().url()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Validate that either bookingId or orderId is provided
      if (!input.bookingId && !input.orderId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Either bookingId or orderId is required' });
      }

      if (input.bookingId && input.orderId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Provide only bookingId or orderId, not both' });
      }

      let providerId: string;
      let orderOrBookingId: string;

      // Check if booking/order exists and belongs to customer
      if (input.bookingId) {
        const booking = await Booking.findById(input.bookingId);
        if (!booking) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
        }

        if (booking.customerId.toString() !== ctx.user.userId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        if (booking.status !== 'completed') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Can only review completed bookings' });
        }

        // Check if review already exists
        const existingReview = await Review.findOne({ bookingId: input.bookingId });
        if (existingReview) {
          throw new TRPCError({ code: 'CONFLICT', message: 'Review already exists for this booking' });
        }

        providerId = booking.providerId.toString();
        orderOrBookingId = input.bookingId;
      } else {
        // Handle order review
        const order = await Booking.findById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }

        if (order.customerId.toString() !== ctx.user.userId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
        }

        if (order.status !== 'completed') {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Can only review completed orders' });
        }

        // Check if review already exists
        const existingReview = await Review.findOne({ orderId: input.orderId });
        if (existingReview) {
          throw new TRPCError({ code: 'CONFLICT', message: 'Review already exists for this order' });
        }

        providerId = order.providerId.toString();
        orderOrBookingId = input.orderId!;
      }

      // Create review
      const reviewData: any = {
        customerId: ctx.user.userId,
        providerId,
        rating: input.rating,
        comment: input.comment,
        photos: input.photos || [],
      };

      if (input.bookingId) {
        reviewData.bookingId = input.bookingId;
      } else {
        reviewData.orderId = input.orderId;
      }

      const review = await Review.create(reviewData);

      // Update provider rating
      const provider = await ServiceProvider.findById(providerId);
      if (provider) {
        const reviews = await Review.find({ providerId: provider._id });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

        provider.rating = Math.round(avgRating * 10) / 10;
        provider.reviewCount = reviews.length;
        await provider.save();

        // Notify provider
        await Notification.create({
          userId: provider.userId,
          type: 'review',
          title: 'New Review',
          body: `You received a ${input.rating}-star review!`,
          data: { reviewId: review._id.toString() },
        });
      }

      return {
        id: review._id.toString(),
        rating: review.rating,
      };
    }),

  // Get reviews by provider
  getByProvider: publicProcedure
    .input(
      z.object({
        providerId: z.string(),
        limit: z.number().default(20),
        skip: z.number().default(0),
        rating: z.number().min(1).max(5).optional(),
      })
    )
    .query(async ({ input }) => {
      const query: any = { providerId: input.providerId };
      if (input.rating) {
        query.rating = input.rating;
      }

      const reviews = await Review.find(query)
        .populate('customerId', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(input.limit)
        .skip(input.skip);

      return reviews.map((review) => ({
        id: review._id.toString(),
        customer: {
          name: (review.customerId as any).name,
          avatar: (review.customerId as any).avatar,
        },
        rating: review.rating,
        comment: review.comment,
        photos: review.photos,
        response: review.response,
        createdAt: review.createdAt,
      }));
    }),

  // Provider responds to review
  respond: providerProcedure
    .input(
      z.object({
        reviewId: z.string(),
        response: z.string().min(1).max(500),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const review = await Review.findById(input.reviewId);

      if (!review) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Review not found' });
      }

      // Check if review belongs to provider
      const provider = await ServiceProvider.findOne({ userId: ctx.user.userId });
      if (!provider || review.providerId.toString() !== provider._id.toString()) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
      }

      review.response = input.response;
      await review.save();

      // Notify customer
      await Notification.create({
        userId: review.customerId,
        type: 'review',
        title: 'Review Response',
        body: 'The provider responded to your review',
        data: { reviewId: review._id.toString() },
      });

      return {
        id: review._id.toString(),
        response: review.response,
      };
    }),

  // Get rating stats
  getStats: publicProcedure.input(z.object({ providerId: z.string() })).query(async ({ input }) => {
    const reviews = await Review.find({ providerId: input.providerId });

    const distribution = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    reviews.forEach((review) => {
      distribution[review.rating as keyof typeof distribution]++;
    });

    const total = reviews.length;
    const avgRating = total > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;

    return {
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviews: total,
      distribution: {
        5: (distribution[5] / total) * 100 || 0,
        4: (distribution[4] / total) * 100 || 0,
        3: (distribution[3] / total) * 100 || 0,
        2: (distribution[2] / total) * 100 || 0,
        1: (distribution[1] / total) * 100 || 0,
      },
    };
  }),
});
