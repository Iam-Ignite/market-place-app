import { z } from 'zod';
import { router, publicProcedure, providerProcedure, protectedProcedure } from '../trpc';
import { ServiceProvider, User, Category } from '@/lib/db/models';
import { TRPCError } from '@trpc/server';
import { IServiceWithProvider } from '@/types';

export const providerRouter = router({
  // Create provider profile
  create: providerProcedure
    .input(
      z.object({
        businessName: z.string().min(2),
        description: z.string().min(10),
        category: z.string(),
        serviceType: z.enum(['shop', 'personal']),
        primaryBusinessType: z.enum(['shop', 'service']).optional(),
        secondaryBusinessType: z.enum(['shop', 'service']).optional(),
        latitude: z.number(),
        longitude: z.number(),
        address: z.string(),
        photos: z.array(
          z.string().refine(
            (val) => {
              // Accept both URLs (legacy Cloudinary) and data URIs (base64)
              return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/');
            },
            { message: 'Photo must be a valid URL or base64 data URI' }
          )
        ),
        contactNumber: z.string(),
        services: z.array(
          z.object({
            name: z.string(),
            price: z.number(),
            duration: z.number().optional(),
            image: z.string().refine(
              (val) => {
                // Accept both URLs (legacy Cloudinary) and data URIs (base64)
                return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/');
              },
              { message: 'Image must be a valid URL or base64 data URI' }
            ).optional(),
            itemType: z.enum(['product', 'service']).optional(),
          })
        ),
        openingHours: z.object({
          monday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          tuesday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          wednesday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          thursday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          friday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          saturday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          sunday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if provider already has a profile
      const existing = await ServiceProvider.findOne({ userId: ctx.user.userId });
      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Provider profile already exists',
        });
      }

      const provider = await ServiceProvider.create({
        userId: ctx.user.userId,
        businessName: input.businessName,
        description: input.description,
        category: input.category,
        serviceType: input.serviceType,
        primaryBusinessType: input.primaryBusinessType,
        secondaryBusinessType: input.secondaryBusinessType,
        location: {
          type: 'Point',
          coordinates: [input.longitude, input.latitude],
        },
        address: input.address,
        photos: input.photos,
        contactNumber: input.contactNumber,
        services: input.services,
        openingHours: input.openingHours,
      });

      return {
        id: provider._id.toString(),
        businessName: provider.businessName,
      };
    }),

  // Update provider profile
  update: providerProcedure
    .input(
      z.object({
        businessName: z.string().min(2).optional(),
        description: z.string().min(10).optional(),
        category: z.string().optional(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        address: z.string().optional(),
        photos: z.array(
          z.string().refine(
            (val) => {
              // Accept both URLs (legacy Cloudinary) and data URIs (base64)
              return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/');
            },
            { message: 'Photo must be a valid URL or base64 data URI' }
          )
        ).optional(),
        contactNumber: z.string().optional(),
        services: z
          .array(
            z.object({
              _id: z.string().optional(),
              name: z.string(),
              price: z.number(),
              duration: z.number().optional(),
              image: z.string().refine(
                (val) => {
                  // Accept both URLs (legacy Cloudinary) and data URIs (base64)
                  return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:image/');
                },
                { message: 'Image must be a valid URL or base64 data URI' }
              ).optional(),
              itemType: z.enum(['product', 'service']).optional(),
            })
          )
          .optional(),
        openingHours: z
          .object({
            monday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            tuesday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            wednesday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            thursday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            friday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            saturday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
            sunday: z.object({ open: z.string(), close: z.string(), closed: z.boolean() }),
          })
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const updateData: any = { ...input };

      if (input.latitude && input.longitude) {
        updateData.location = {
          type: 'Point',
          coordinates: [input.longitude, input.latitude],
        };
        delete updateData.latitude;
        delete updateData.longitude;
      }

      const provider = await ServiceProvider.findOneAndUpdate(
        { userId: ctx.user.userId },
        { $set: updateData },
        { new: true }
      );

      if (!provider) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider profile not found' });
      }

      return {
        id: provider._id.toString(),
        businessName: provider.businessName,
      };
    }),

  // Get nearby providers
  getNearby: publicProcedure
    .input(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        radius: z.number().default(5000), // meters
        category: z.string().optional(),
        serviceType: z.enum(['shop', 'personal']).optional(),
        limit: z.number().default(50),
        skip: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const query: any = {
        isActive: true,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [input.longitude, input.latitude],
            },
            $maxDistance: input.radius,
          },
        },
      };

      if (input.category) {
        query.category = input.category;
      }

      if (input.serviceType) {
        query.serviceType = input.serviceType;
      }

      const providers = await ServiceProvider.find(query)
        .populate('category', 'name icon slug')
        .limit(input.limit)
        .skip(input.skip);

      return providers.map((provider) => {
        const [lng, lat] = provider.location.coordinates;
        return {
          id: provider._id.toString(),
          businessName: provider.businessName,
          description: provider.description,
          category: {
            id: (provider.category as any)._id.toString(),
            name: (provider.category as any).name,
            icon: (provider.category as any).icon,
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

  // Get provider by ID
  getById: publicProcedure.input(z.object({ id: z.string() })).query(async ({ input }) => {
    const provider = await ServiceProvider.findById(input.id)
      .populate('category', 'name icon slug')
      .populate('userId', 'name avatar');

    if (!provider) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider not found' });
    }

    // Increment view count
    provider.viewCount += 1;
    await provider.save();

    const [lng, lat] = provider.location.coordinates;

    return {
      id: provider._id.toString(),
      businessName: provider.businessName,
      description: provider.description,
      category: {
        id: (provider.category as any)._id.toString(),
        name: (provider.category as any).name,
        icon: (provider.category as any).icon,
      },
      serviceType: provider.serviceType,
      latitude: lat,
      longitude: lng,
      address: provider.address,
      photos: provider.photos,
      openingHours: provider.openingHours,
      contactNumber: provider.contactNumber,
      rating: provider.rating,
      reviewCount: provider.reviewCount,
      viewCount: provider.viewCount,
      services: provider.services.map((s) => ({
        id: s._id.toString(),
        name: s.name,
        price: s.price,
        duration: s.duration,
      })),
      owner: {
        id: (provider.userId as any)._id.toString(),
        name: (provider.userId as any).name,
        avatar: (provider.userId as any).avatar,
      },
    };
  }),

  // Search providers
  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        latitude: z.number().optional(),
        longitude: z.number().optional(),
        radius: z.number().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ input }) => {
      const searchQuery: any = {
        isActive: true,
        $text: { $search: input.query },
      };

      if (input.latitude && input.longitude && input.radius) {
        searchQuery.location = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [input.longitude, input.latitude],
            },
            $maxDistance: input.radius,
          },
        };
      }

      const providers = await ServiceProvider.find(searchQuery)
        .populate('category', 'name icon')
        .limit(input.limit);

      return providers.map((provider) => {
        const [lng, lat] = provider.location.coordinates;
        return {
          id: provider._id.toString(),
          businessName: provider.businessName,
          description: provider.description,
          category: {
            id: (provider.category as any)._id.toString(),
            name: (provider.category as any).name,
            icon: (provider.category as any).icon,
          },
          latitude: lat,
          longitude: lng,
          photos: provider.photos,
          rating: provider.rating,
          reviewCount: provider.reviewCount,
        };
      });
    }),

  // Get my provider profile
  getMyProfile: providerProcedure.query(async ({ ctx }) => {
    const provider = await ServiceProvider.findOne({ userId: ctx.user.userId }).populate(
      'category',
      'name icon slug'
    );

    if (!provider) {
      return null;
    }

    const [lng, lat] = provider.location.coordinates;

    return {
      id: provider._id.toString(),
      businessName: provider.businessName,
      description: provider.description,
      category: {
        id: (provider.category as any)._id.toString(),
        name: (provider.category as any).name,
        icon: (provider.category as any).icon,
      },
      serviceType: provider.serviceType,
      primaryBusinessType: provider.primaryBusinessType,
      secondaryBusinessType: provider.secondaryBusinessType,
      latitude: lat,
      longitude: lng,
      address: provider.address,
      photos: provider.photos,
      openingHours: provider.openingHours,
      contactNumber: provider.contactNumber,
      rating: provider.rating,
      reviewCount: provider.reviewCount,
      viewCount: provider.viewCount,
      services: provider.services.map((s) => ({
        id: s._id.toString(),
        name: s.name,
        price: s.price,
        duration: s.duration,
      })),
      isActive: provider.isActive,
    };
  }),

  // Get provider stats
  getStats: providerProcedure
    .input(
      z
        .object({
          period: z.enum(['today', '7days', '30days']).default('today'),
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const provider = await ServiceProvider.findOne({ userId: ctx.user.userId });

      if (!provider) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider profile not found' });
      }

      // Import Booking model here to avoid circular dependency
      const { Booking } = await import('@/lib/db/models');

      // Calculate date range based on period
      let dateFilter: any = {};
      let previousDateFilter: any = {};
      const now = new Date();
      const period = input?.period || 'today';

      if (period === 'today') {
        const startOfDay = new Date(now.setHours(0, 0, 0, 0));
        dateFilter = { createdAt: { $gte: startOfDay } };

        // Yesterday for comparison
        const yesterday = new Date(startOfDay);
        yesterday.setDate(yesterday.getDate() - 1);
        const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
        previousDateFilter = {
          createdAt: {
            $gte: startOfYesterday,
            $lt: startOfDay
          }
        };
      } else if (period === '7days') {
        const startOfPeriod = new Date();
        startOfPeriod.setDate(startOfPeriod.getDate() - 7);
        dateFilter = { createdAt: { $gte: startOfPeriod } };

        // Previous 7 days for comparison
        const previousStart = new Date(startOfPeriod);
        previousStart.setDate(previousStart.getDate() - 7);
        previousDateFilter = {
          createdAt: {
            $gte: previousStart,
            $lt: startOfPeriod
          }
        };
      } else if (period === '30days') {
        const startOfPeriod = new Date();
        startOfPeriod.setDate(startOfPeriod.getDate() - 30);
        dateFilter = { createdAt: { $gte: startOfPeriod } };

        // Previous 30 days for comparison
        const previousStart = new Date(startOfPeriod);
        previousStart.setDate(previousStart.getDate() - 30);
        previousDateFilter = {
          createdAt: {
            $gte: previousStart,
            $lt: startOfPeriod
          }
        };
      }

      // Current period: Total orders count
      const totalOrders = await Booking.countDocuments({
        providerId: provider._id,
        ...dateFilter,
      });

      // Current period: Total order value (all orders)
      const totalOrderValueResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            ...dateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
          },
        },
      ]);
      const totalOrderValue = totalOrderValueResult[0]?.total || 0;

      // Current period: Pending balance
      const pendingBalanceResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            status: 'pending',
            ...dateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
      ]);
      const pendingBalance = pendingBalanceResult[0]?.total || 0;
      const pendingCount = pendingBalanceResult[0]?.count || 0;

      // Current period: Completed balance
      const completedBalanceResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            status: 'completed',
            ...dateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
      ]);
      const completedBalance = completedBalanceResult[0]?.total || 0;
      const completedCount = completedBalanceResult[0]?.count || 0;

      // Current period: Cancelled balance
      const cancelledBalanceResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            status: { $in: ['cancelled', 'declined'] },
            ...dateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
            count: { $sum: 1 },
          },
        },
      ]);
      const cancelledBalance = cancelledBalanceResult[0]?.total || 0;
      const cancelledCount = cancelledBalanceResult[0]?.count || 0;

      // Average order value
      const avgOrderValue = totalOrders > 0 ? totalOrderValue / totalOrders : 0;

      // Previous period: Total orders count
      const totalOrdersPrevious = await Booking.countDocuments({
        providerId: provider._id,
        ...previousDateFilter,
      });

      // Previous period: Total order value
      const totalOrderValuePreviousResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            ...previousDateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
          },
        },
      ]);
      const totalOrderValuePrevious = totalOrderValuePreviousResult[0]?.total || 0;

      // Previous period: Pending balance
      const pendingBalancePreviousResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            status: 'pending',
            ...previousDateFilter,
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalPrice' },
          },
        },
      ]);
      const pendingBalancePrevious = pendingBalancePreviousResult[0]?.total || 0;

      // Previous period: Average order value
      const avgOrderValuePrevious = totalOrdersPrevious > 0 ? totalOrderValuePrevious / totalOrdersPrevious : 0;

      // Calculate percentage changes
      const ordersChange = totalOrdersPrevious > 0
        ? ((totalOrders - totalOrdersPrevious) / totalOrdersPrevious) * 100
        : totalOrders > 0 ? 100 : 0;

      const valueChange = totalOrderValuePrevious > 0
        ? ((totalOrderValue - totalOrderValuePrevious) / totalOrderValuePrevious) * 100
        : totalOrderValue > 0 ? 100 : 0;

      const avgValueChange = avgOrderValuePrevious > 0
        ? ((avgOrderValue - avgOrderValuePrevious) / avgOrderValuePrevious) * 100
        : avgOrderValue > 0 ? 100 : 0;

      const pendingChange = pendingBalancePrevious > 0
        ? ((pendingBalance - pendingBalancePrevious) / pendingBalancePrevious) * 100
        : pendingBalance > 0 ? 100 : 0;

      // Calculate total ordered items (sum of all items in orders)
      const orderedItemsResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            ...dateFilter,
          },
        },
        {
          $unwind: '$items',
        },
        {
          $group: {
            _id: null,
            totalItems: { $sum: '$items.quantity' },
          },
        },
      ]);
      const orderedItems = orderedItemsResult[0]?.totalItems || 0;

      // Previous period: Ordered items
      const orderedItemsPreviousResult = await Booking.aggregate([
        {
          $match: {
            providerId: provider._id,
            ...previousDateFilter,
          },
        },
        {
          $unwind: '$items',
        },
        {
          $group: {
            _id: null,
            totalItems: { $sum: '$items.quantity' },
          },
        },
      ]);
      const orderedItemsPrevious = orderedItemsPreviousResult[0]?.totalItems || 0;

      // Calculate ordered items change
      const orderedItemsChange = orderedItemsPrevious > 0
        ? ((orderedItems - orderedItemsPrevious) / orderedItemsPrevious) * 100
        : orderedItems > 0 ? 100 : 0;

      return {
        // Main metrics
        totalOrders,
        totalOrderValue,
        orderedItems,
        pendingBalance,
        completedBalance,
        cancelledBalance,
        avgOrderValue,
        pendingCount,
        completedCount,
        cancelledCount,

        // Comparison metrics
        totalOrdersPrevious,
        totalOrderValuePrevious,
        orderedItemsPrevious,
        pendingBalancePrevious,
        avgOrderValuePrevious,

        // Percentage changes
        ordersChange,
        valueChange,
        orderedItemsChange,
        avgValueChange,
        pendingChange,

        // Legacy fields (for backward compatibility)
        viewCount: provider.viewCount,
        rating: provider.rating,
        reviewCount: provider.reviewCount,
        period,
      };
    }),

  // Get all services (flattened feed)
  getAllServices: publicProcedure
    .input(
      z.object({
        latitude: z.number(),
        longitude: z.number(),
        radius: z.number().optional(), // Make radius optional (-1 or undefined = show all)
        category: z.string().optional(),
        serviceType: z.enum(['shop', 'personal']).optional(),
        searchQuery: z.string().optional(),
        sortBy: z.enum(['price', 'rating', 'distance', 'popularity']).default('distance'),
        limit: z.number().default(20),
        skip: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const query: any = {
        isActive: true,
      };

      // Add location query with distance filter
      // Default to 10,000 km (10,000,000 meters) if no radius specified to show all providers
      const nearQuery: any = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [input.longitude, input.latitude],
          },
          $maxDistance: input.radius && input.radius > 0 ? input.radius : 10000000, // 10,000 km default
        },
      };

      query.location = nearQuery;

      if (input.category) {
        query.category = input.category;
      }

      if (input.serviceType) {
        query.serviceType = input.serviceType;
      }

      // Add text search if query provided
      if (input.searchQuery && input.searchQuery.trim()) {
        query.$or = [
          { businessName: { $regex: input.searchQuery, $options: 'i' } },
          { description: { $regex: input.searchQuery, $options: 'i' } },
          { 'services.name': { $regex: input.searchQuery, $options: 'i' } },
        ];
      }

      // Optional debug logging (can be removed in production)
      // console.log('🔍 getAllServices Query:', {
      //   location: [input.latitude, input.longitude],
      //   maxDistance: nearQuery.$near.$maxDistance,
      //   category: input.category || 'all',
      //   serviceType: input.serviceType || 'all',
      // });

      const providers = await ServiceProvider.find(query)
        .populate('category', 'name icon slug')
        .limit(500) // Increased limit to get more providers
        .skip(0);

      // console.log('  ✅ Providers found:', providers.length);

      // Flatten services from all providers - show only first service per provider
      const allServices: IServiceWithProvider[] = [];
      let skippedNoLocation = 0;
      let skippedNoService = 0;
      let skippedNoCategory = 0;

      for (const provider of providers) {
        // Skip providers without proper location data
        if (!provider.location || !provider.location.coordinates) {
          skippedNoLocation++;
          continue;
        }

        const [lng, lat] = provider.location.coordinates;

        // Only show the first service for each provider to avoid duplicates
        const service = provider.services[0];

        // Skip if no service or category is not populated
        if (!service) {
          skippedNoService++;
          continue;
        }

        // Check if category is populated properly
        if (!provider.category || typeof provider.category === 'string') {
          skippedNoCategory++;
          continue;
        }

        const category = provider.category as any;
        const categoryId = category._id || category.id;

        if (!categoryId) {
          skippedNoCategory++;
          continue;
        }

        allServices.push({
          serviceId: service._id.toString(),
          serviceName: service.name,
          price: service.price,
          duration: service.duration,
          providerId: provider._id.toString(),
          businessName: provider.businessName,
          description: provider.description,
          serviceType: provider.serviceType,
          category: {
            id: categoryId.toString(),
            name: category.name || 'Unknown',
            icon: category.icon || '📦',
          },
          latitude: lat,
          longitude: lng,
          address: provider.address,
          photos: provider.photos,
          rating: provider.rating,
          reviewCount: provider.reviewCount,
          contactNumber: provider.contactNumber,
        });
      }

      // Sort services based on sortBy parameter
      switch (input.sortBy) {
        case 'price':
          allServices.sort((a, b) => a.price - b.price);
          break;
        case 'rating':
          allServices.sort((a, b) => b.rating - a.rating);
          break;
        case 'popularity':
          allServices.sort((a, b) => b.reviewCount - a.reviewCount);
          break;
        case 'distance':
        default:
          // Already sorted by distance due to $near query
          break;
      }

      // Optional debug logging for filtering summary
      // console.log(`📊 Filtering: skipped ${skippedNoLocation + skippedNoService + skippedNoCategory}, returning ${allServices.length} services`);

      // Apply pagination
      const paginatedServices = allServices.slice(input.skip, input.skip + input.limit);

      return {
        services: paginatedServices,
        total: allServices.length,
        hasMore: input.skip + input.limit < allServices.length,
      };
    }),

  // Update business types (after onboarding)
  updateBusinessTypes: providerProcedure
    .input(
      z.object({
        primaryBusinessType: z.enum(['shop', 'service']),
        secondaryBusinessType: z.enum(['shop', 'service']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const provider = await ServiceProvider.findOneAndUpdate(
        { userId: ctx.user.userId },
        {
          $set: {
            primaryBusinessType: input.primaryBusinessType,
            secondaryBusinessType: input.secondaryBusinessType,
          },
        },
        { new: true }
      ).populate('category', 'name icon slug');

      if (!provider) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Provider profile not found' });
      }

      return {
        id: provider._id.toString(),
        businessName: provider.businessName,
        primaryBusinessType: provider.primaryBusinessType,
        secondaryBusinessType: provider.secondaryBusinessType,
        enabledBusinessTypes: provider.enabledBusinessTypes,
      };
    }),
});
