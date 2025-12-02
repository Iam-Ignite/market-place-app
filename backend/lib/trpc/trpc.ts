import { initTRPC, TRPCError } from '@trpc/server';
import { Context } from './context';
import superjson from 'superjson';

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// Protected procedure that requires authentication
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // Now user is guaranteed to exist
      userId: ctx.user.userId, // Extract userId for easy access
    },
  });
});

// Provider-only procedure
export const providerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'provider') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Provider access required' });
  }

  return next({ ctx });
});

// Customer-only procedure
export const customerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'customer') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Customer access required' });
  }

  return next({ ctx });
});
