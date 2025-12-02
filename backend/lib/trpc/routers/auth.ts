import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { User } from '@/lib/db/models';
import { hashPassword, comparePassword } from '@/lib/auth/password';
import { signToken } from '@/lib/auth/jwt';
import { TRPCError } from '@trpc/server';

export const authRouter = router({
  // Signup
  signup: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(2),
        role: z.enum(['customer', 'provider']),
        phone: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      // Check if user already exists
      const existingUser = await User.findOne({ email: input.email });
      if (existingUser) {
        throw new TRPCError({ code: 'CONFLICT', message: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await hashPassword(input.password);

      // Create user
      const user = await User.create({
        email: input.email,
        password: hashedPassword,
        name: input.name,
        role: input.role,
        phone: input.phone,
        interests: [],
      });

      // Generate token
      const token = signToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      return {
        token,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar,
        },
      };
    }),

  // Login
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      // Find user
      const user = await User.findOne({ email: input.email });
      if (!user) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      // Check password
      const isValid = await comparePassword(input.password, user.password);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      // Generate token
      const token = signToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      return {
        token,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          phone: user.phone,
          avatar: user.avatar,
        },
      };
    }),

  // Get current user
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await User.findById(ctx.user.userId).select('-password');
    if (!user) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
    }

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      interests: user.interests.map((id) => id.toString()),
    };
  }),

  // Update profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
        avatar: z.string().url().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await User.findByIdAndUpdate(
        ctx.user.userId,
        { $set: input },
        { new: true }
      ).select('-password');

      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
      }

      return {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      };
    }),

  // Update interests
  updateInterests: protectedProcedure
    .input(z.object({ interests: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const user = await User.findByIdAndUpdate(
        ctx.user.userId,
        { $set: { interests: input.interests } },
        { new: true }
      ).select('-password');

      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
      }

      return {
        id: user._id.toString(),
        interests: user.interests.map((id) => id.toString()),
      };
    }),

  // Register push token
  registerPushToken: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await User.findByIdAndUpdate(ctx.user.userId, { pushToken: input.token });
      return { success: true };
    }),
});
