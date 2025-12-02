import mongoose, { Schema, Document } from 'mongoose';

export type AssignmentStatus = 'assigned' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';

export interface IOrderAssignment extends Document {
  orderId: mongoose.Types.ObjectId;
  staffId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  status: AssignmentStatus;
  assignedAt: Date;
  pickedUpAt?: Date;
  deliveredAt?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderAssignmentSchema = new Schema<IOrderAssignment>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    staffId: {
      type: Schema.Types.ObjectId,
      ref: 'Staff',
      required: true,
      index: true,
    },
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceProvider',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'],
      default: 'assigned',
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    pickedUpAt: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
orderAssignmentSchema.index({ orderId: 1 });
orderAssignmentSchema.index({ staffId: 1, status: 1 });
orderAssignmentSchema.index({ providerId: 1, status: 1 });

export const OrderAssignment =
  mongoose.models.OrderAssignment ||
  mongoose.model<IOrderAssignment>('OrderAssignment', orderAssignmentSchema);
