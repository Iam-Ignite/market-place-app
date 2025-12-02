import mongoose, { Schema } from 'mongoose';
import { IBooking } from '@/types';

const OrderItemSchema = new Schema({
  serviceId: { type: Schema.Types.ObjectId, required: true },
  serviceName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
});

const DeliveryAddressSchema = new Schema({
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String },
  landmark: { type: String },
});

const BookingSchema = new Schema<IBooking>(
  {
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
    orderType: {
      type: String,
      enum: ['shop', 'appointment'],
      required: true,
    },
    // For single service bookings (appointments or single orders)
    serviceId: {
      type: Schema.Types.ObjectId,
      required: function(this: IBooking) {
        return !this.items || this.items.length === 0;
      },
    },
    serviceName: {
      type: String,
      required: function(this: IBooking) {
        return !this.items || this.items.length === 0;
      },
    },
    quantity: {
      type: Number,
      default: 1,
    },
    // For multiple items (shop orders with cart)
    items: [OrderItemSchema],
    // Date and time (required for appointments, optional for shop orders)
    date: {
      type: Date,
      required: function(this: IBooking) {
        return this.orderType === 'appointment';
      },
    },
    timeSlot: {
      type: String,
      required: function(this: IBooking) {
        return this.orderType === 'appointment';
      },
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
      default: 'pending',
    },
    declineReason: {
      type: String,
    },
    notes: {
      type: String,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    // Delivery information
    deliveryMethod: {
      type: String,
      enum: ['pickup', 'delivery'],
      default: 'pickup',
    },
    deliveryAddress: {
      type: DeliveryAddressSchema,
      required: function(this: IBooking) {
        return this.deliveryMethod === 'delivery';
      },
    },
    contactPhone: {
      type: String,
    },
    // Payment information
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentReference: {
      type: String,
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'bank_transfer', 'ussd', 'cash'],
    },
    paidAt: {
      type: Date,
    },
    paymentAmount: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
BookingSchema.index({ customerId: 1, status: 1 });
BookingSchema.index({ providerId: 1, status: 1 });
BookingSchema.index({ orderType: 1, status: 1 });
BookingSchema.index({ date: 1 });
BookingSchema.index({ status: 1 });
BookingSchema.index({ paymentStatus: 1 });
BookingSchema.index({ createdAt: -1 });

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
