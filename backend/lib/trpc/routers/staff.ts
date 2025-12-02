import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { Staff } from '@/lib/db/models/Staff';
import ServiceProvider from '@/lib/db/models/ServiceProvider';
import { TRPCError } from '@trpc/server';

export const staffRouter = router({
  // Get all staff members for the provider
  getAll: protectedProcedure.query(async ({ ctx }) => {
    // Get provider profile
    const provider = await ServiceProvider.findOne({ userId: ctx.user.id });
    if (!provider) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Provider profile not found',
      });
    }

    const staff = await Staff.find({ providerId: provider._id }).sort({ createdAt: -1 });

    return staff.map((member) => ({
      id: member._id.toString(),
      name: member.name,
      role: member.role,
      phone: member.phone,
      email: member.email,
      isActive: member.isActive,
      createdAt: member.createdAt.toISOString(),
    }));
  }),

  // Create a new staff member
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        role: z.enum(['dispatch_rider', 'assistant', 'manager']),
        phone: z.string().min(10, 'Phone number must be at least 10 digits'),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get provider profile
      const provider = await ServiceProvider.findOne({ userId: ctx.user.id });
      if (!provider) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Provider profile not found',
        });
      }

      // Create staff member
      const staff = await Staff.create({
        providerId: provider._id,
        name: input.name,
        role: input.role,
        phone: input.phone,
        email: input.email,
        isActive: true,
      });

      return {
        id: staff._id.toString(),
        name: staff.name,
        role: staff.role,
        phone: staff.phone,
        email: staff.email,
        isActive: staff.isActive,
        createdAt: staff.createdAt.toISOString(),
      };
    }),

  // Update staff member
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        role: z.enum(['dispatch_rider', 'assistant', 'manager']).optional(),
        phone: z.string().min(10).optional(),
        email: z.string().email().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get provider profile
      const provider = await ServiceProvider.findOne({ userId: ctx.user.id });
      if (!provider) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Provider profile not found',
        });
      }

      // Find and update staff member
      const staff = await Staff.findOne({ _id: input.id, providerId: provider._id });
      if (!staff) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Staff member not found',
        });
      }

      // Update fields
      if (input.name) staff.name = input.name;
      if (input.role) staff.role = input.role;
      if (input.phone) staff.phone = input.phone;
      if (input.email !== undefined) staff.email = input.email;
      if (input.isActive !== undefined) staff.isActive = input.isActive;

      await staff.save();

      return {
        id: staff._id.toString(),
        name: staff.name,
        role: staff.role,
        phone: staff.phone,
        email: staff.email,
        isActive: staff.isActive,
        createdAt: staff.createdAt.toISOString(),
      };
    }),

  // Delete staff member
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Get provider profile
      const provider = await ServiceProvider.findOne({ userId: ctx.user.id });
      if (!provider) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Provider profile not found',
        });
      }

      // Find and delete staff member
      const staff = await Staff.findOneAndDelete({ _id: input.id, providerId: provider._id });
      if (!staff) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Staff member not found',
        });
      }

      return { success: true, id: input.id };
    }),

  // Get staff member by ID
  getById: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    // Get provider profile
    const provider = await ServiceProvider.findOne({ userId: ctx.user.id });
    if (!provider) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Provider profile not found',
      });
    }

    const staff = await Staff.findOne({ _id: input.id, providerId: provider._id });
    if (!staff) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Staff member not found',
      });
    }

    return {
      id: staff._id.toString(),
      name: staff.name,
      role: staff.role,
      phone: staff.phone,
      email: staff.email,
      isActive: staff.isActive,
      createdAt: staff.createdAt.toISOString(),
    };
  }),
});
