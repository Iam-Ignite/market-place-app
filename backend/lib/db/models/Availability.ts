import mongoose, { Schema } from 'mongoose';
import { IAvailability } from '@/types';

const TimeSlotSchema = new Schema({
  time: { type: String, required: true },
  available: { type: Boolean, default: true },
});

const AvailabilitySchema = new Schema<IAvailability>(
  {
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    slots: [TimeSlotSchema],
  },
  {
    timestamps: true,
  }
);

// Indexes
AvailabilitySchema.index({ providerId: 1, date: 1 }, { unique: true });

export default mongoose.models.Availability ||
  mongoose.model<IAvailability>('Availability', AvailabilitySchema);
