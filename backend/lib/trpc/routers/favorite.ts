import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { Favorite, ServiceProvider } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';

export const favoriteRouter = router({
  // Toggle favorite (add/remove)
  toggle: protectedProcedure
    .input(z.object({ providerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Check if provider exists
      const provider = await ServiceProvider.findById(input.providerId);
      if (!provider) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider not found' });
      }

      // Check if already favorited
      const existing = await Favorite.findOne({
        userId: ctx.user.userId,
        providerId: input.providerId,
      });

      if (existing) {
        // Remove favorite
        await Favorite.findByIdAndDelete(existing._id);
        return {
          isFavorite: false,
          message: 'Removed from favorites',
        };
      } else {
        // Add favorite
        await Favorite.create({
          userId: ctx.user.userId,
          providerId: input.providerId,
        });
        return {
          isFavorite: true,
          message: 'Added to favorites',
        };
      }
    }),

  // Check if provider is favorited
  check: protectedProcedure
    .input(z.object({ providerId: z.string() }))
    .query(async ({ ctx, input }) => {
      const favorite = await Favorite.findOne({
        userId: ctx.user.userId,
        providerId: input.providerId,
      });

      return {
        isFavorite: !!favorite,
      };
    }),

  // Get all favorites
  getAll: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        skip: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const favorites = await Favorite.find({ userId: ctx.user.userId })
        .populate({
          path: 'providerId',
          populate: { path: 'category', select: 'name icon slug' },
        })
        .sort({ createdAt: -1 })
        .limit(input.limit)
        .skip(input.skip);

      return favorites
        .filter((fav) => fav.providerId) // Filter out any null providers (deleted)
        .map((fav) => {
          const provider = fav.providerId as any;
          const [lng, lat] = provider.location.coordinates;

          return {
            id: provider._id.toString(),
            businessName: provider.businessName,
            description: provider.description,
            category: {
              id: provider.category._id.toString(),
              name: provider.category.name,
              icon: provider.category.icon,
            },
            serviceType: provider.serviceType,
            latitude: lat,
            longitude: lng,
            address: provider.address,
            photos: provider.photos,
            rating: provider.rating,
            reviewCount: provider.reviewCount,
            services: provider.services.map((s: any) => ({
              id: s._id.toString(),
              name: s.name,
              price: s.price,
              duration: s.duration,
            })),
          };
        });
    }),

  // Get favorites count
  getCount: protectedProcedure.query(async ({ ctx }) => {
    const count = await Favorite.countDocuments({ userId: ctx.user.userId });
    return { count };
  }),
});
