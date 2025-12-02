import { router, publicProcedure } from '../trpc';
import { Category } from '@/lib/db/models';

export const categoryRouter = router({
  // Get all categories
  getAll: publicProcedure.query(async () => {
    const categories = await Category.find().sort({ name: 1 });
    return categories.map((cat) => ({
      id: cat._id.toString(),
      name: cat.name,
      icon: cat.icon,
      slug: cat.slug,
    }));
  }),
});
