import mongoose, { Schema } from 'mongoose';
import { IServiceProvider } from '@/types';

const ServiceSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: Number, required: false }, // Optional for products
  image: { type: String }, // Optional image URL for the service/product
  itemType: { type: String, enum: ['product', 'service'], required: false }, // product or service
});

const OpeningHoursSchema = new Schema({
  open: { type: String, default: '09:00' },
  close: { type: String, default: '18:00' },
  closed: { type: Boolean, default: false },
});

const ServiceProviderSchema = new Schema<IServiceProvider>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    serviceType: {
      type: String,
      enum: ['shop', 'personal'],
      required: true,
    },
    primaryBusinessType: {
      type: String,
      enum: ['shop', 'service'],
      required: false, // Will be required after migration
    },
    secondaryBusinessType: {
      type: String,
      enum: ['shop', 'service'],
      required: false,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    address: {
      type: String,
      required: true,
    },
    photos: [
      {
        type: String,
      },
    ],
    openingHours: {
      monday: { type: OpeningHoursSchema, default: () => ({}) },
      tuesday: { type: OpeningHoursSchema, default: () => ({}) },
      wednesday: { type: OpeningHoursSchema, default: () => ({}) },
      thursday: { type: OpeningHoursSchema, default: () => ({}) },
      friday: { type: OpeningHoursSchema, default: () => ({}) },
      saturday: { type: OpeningHoursSchema, default: () => ({}) },
      sunday: { type: OpeningHoursSchema, default: () => ({ closed: true }) },
    },
    contactNumber: {
      type: String,
      required: true,
    },
    services: [ServiceSchema],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual field to compute enabled business types
ServiceProviderSchema.virtual('enabledBusinessTypes').get(function (this: IServiceProvider) {
  // For backwards compatibility, use primaryBusinessType if set, otherwise derive from serviceType
  const primary = this.primaryBusinessType || (this.serviceType === 'personal' ? 'service' : this.serviceType);
  const types: ('shop' | 'service')[] = [primary as 'shop' | 'service'];

  if (this.secondaryBusinessType && this.secondaryBusinessType !== primary) {
    types.push(this.secondaryBusinessType as 'shop' | 'service');
  }

  return types;
});

// Geospatial index for location queries
ServiceProviderSchema.index({ location: '2dsphere' });

// Text index for search
ServiceProviderSchema.index({ businessName: 'text', description: 'text' });

// Other indexes
ServiceProviderSchema.index({ category: 1 });
ServiceProviderSchema.index({ userId: 1 });
ServiceProviderSchema.index({ rating: -1 });
ServiceProviderSchema.index({ isActive: 1 });
ServiceProviderSchema.index({ serviceType: 1 });

export default mongoose.models.ServiceProvider ||
  mongoose.model<IServiceProvider>('ServiceProvider', ServiceProviderSchema);
