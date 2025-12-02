import mongoose, { Schema } from 'mongoose';
import { IReview } from '@/types';

const ReviewSchema = new Schema<IReview>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: false,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: false,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
    },
    photos: [
      {
        type: String,
      },
    ],
    response: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ReviewSchema.index({ providerId: 1, createdAt: -1 });
ReviewSchema.index({ customerId: 1 });
ReviewSchema.index({ bookingId: 1 }, { unique: true, sparse: true }); // One review per booking
ReviewSchema.index({ orderId: 1 }, { unique: true, sparse: true }); // One review per order
ReviewSchema.index({ rating: -1 });

// Update provider's rating when a new review is created
ReviewSchema.post('save', async function () {
  const Review = this.constructor as mongoose.Model<IReview>;
  const ServiceProvider = mongoose.model('ServiceProvider');

  const stats = await Review.aggregate([
    { $match: { providerId: this.providerId } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await ServiceProvider.findByIdAndUpdate(this.providerId, {
      rating: Math.round(stats[0].avgRating * 10) / 10, // Round to 1 decimal
      reviewCount: stats[0].count,
    });
  }
});

// Update provider's rating when a review is deleted
ReviewSchema.post('findOneAndDelete', async function (doc) {
  if (!doc) return;

  const Review = mongoose.model('Review') as mongoose.Model<IReview>;
  const ServiceProvider = mongoose.model('ServiceProvider');

  const stats = await Review.aggregate([
    { $match: { providerId: doc.providerId } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await ServiceProvider.findByIdAndUpdate(doc.providerId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count,
    });
  } else {
    // No reviews left
    await ServiceProvider.findByIdAndUpdate(doc.providerId, {
      rating: 0,
      reviewCount: 0,
    });
  }
});

export default mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
