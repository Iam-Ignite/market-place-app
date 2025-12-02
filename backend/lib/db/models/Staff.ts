import mongoose, { Schema, Document } from 'mongoose';

export type StaffRole = 'dispatch_rider' | 'assistant' | 'manager';

export interface IStaff extends Document {
  providerId: mongoose.Types.ObjectId;
  name: string;
  role: StaffRole;
  phone: string;
  email?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const staffSchema = new Schema<IStaff>(
  {
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['dispatch_rider', 'assistant', 'manager'],
      required: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
staffSchema.index({ providerId: 1, isActive: 1 });

export const Staff = mongoose.models.Staff || mongoose.model<IStaff>('Staff', staffSchema);
