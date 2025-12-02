import mongoose, { Schema } from 'mongoose';
import { IFavorite } from '@/types';

const FavoriteSchema = new Schema<IFavorite>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate favorites and optimize lookups
FavoriteSchema.index({ userId: 1, providerId: 1 }, { unique: true });

// Index for fetching all favorites of a user
FavoriteSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Favorite || mongoose.model<IFavorite>('Favorite', FavoriteSchema);
