import { router } from './trpc';
import { authRouter } from './routers/auth';
import { categoryRouter } from './routers/category';
import { providerRouter } from './routers/provider';
import { bookingRouter } from './routers/booking';
import { orderRouter } from './routers/order';
import { reviewRouter } from './routers/review';
import { favoriteRouter } from './routers/favorite';
import { messageRouter } from './routers/message';
import { paymentRouter } from './routers/payment';
import { staffRouter } from './routers/staff';

export const appRouter = router({
  auth: authRouter,
  category: categoryRouter,
  provider: providerRouter,
  booking: bookingRouter,
  order: orderRouter,
  review: reviewRouter,
  favorite: favoriteRouter,
  message: messageRouter,
  payment: paymentRouter,
  staff: staffRouter,
});

export type AppRouter = typeof appRouter;
