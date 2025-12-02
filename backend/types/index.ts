import { Document, Types } from 'mongoose';

export type UserRole = 'customer' | 'provider' | 'dispatch';

export type ServiceType = 'shop' | 'personal';
export type BusinessType = 'shop' | 'service';

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  role: UserRole;
  name: string;
  phone?: string;
  avatar?: string;
  interests: Types.ObjectId[];
  pushToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: string;
  icon: string;
  slug: string;
  createdAt: Date;
}

export type ItemType = 'product' | 'service';

export interface IService {
  _id: Types.ObjectId;
  name: string;
  price: number;
  duration?: number; // in minutes - optional for products
  image?: string; // Optional image URL for the service/product
  itemType?: ItemType; // product or service - helps distinguish in hybrid businesses
}

export interface IServiceWithProvider {
  serviceId: string;
  serviceName: string;
  price: number;
  duration: number;
  providerId: string;
  businessName: string;
  description: string;
  serviceType: ServiceType;
  category: {
    id: string;
    name: string;
    icon: string;
  };
  latitude: number;
  longitude: number;
  address: string;
  photos: string[];
  rating: number;
  reviewCount: number;
  contactNumber: string;
}

export interface IOpeningHours {
  open: string; // "09:00"
  close: string; // "18:00"
  closed: boolean;
}

export interface ILocation {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface IServiceProvider extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  businessName: string;
  description: string;
  category: Types.ObjectId;
  serviceType: ServiceType;
  primaryBusinessType?: BusinessType;  // New field for hybrid model
  secondaryBusinessType?: BusinessType;  // Optional secondary business type
  enabledBusinessTypes: BusinessType[];  // Virtual field - computed from primary + secondary
  location: ILocation;
  address: string;
  photos: string[];
  openingHours: {
    monday: IOpeningHours;
    tuesday: IOpeningHours;
    wednesday: IOpeningHours;
    thursday: IOpeningHours;
    friday: IOpeningHours;
    saturday: IOpeningHours;
    sunday: IOpeningHours;
  };
  contactNumber: string;
  services: IService[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderType = 'shop' | 'appointment';

export type BookingStatus = 'pending' | 'accepted' | 'declined' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type DeliveryMethod = 'pickup' | 'delivery';

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd' | 'cash';

export interface IDeliveryAddress {
  street: string;
  city: string;
  state: string;
  postalCode?: string;
  landmark?: string;
}

export interface IOrderItem {
  serviceId: Types.ObjectId;
  serviceName: string;
  price: number;
  quantity: number;
}

export interface IBooking extends Document {
  _id: Types.ObjectId;
  customerId: Types.ObjectId;
  providerId: Types.ObjectId;
  orderType: OrderType;
  // Single service fields
  serviceId?: Types.ObjectId;
  serviceName?: string;
  quantity?: number;
  // Multiple items (cart)
  items?: IOrderItem[];
  // Date/Time (required for appointments)
  date?: Date;
  timeSlot?: string;
  status: BookingStatus;
  declineReason?: string;
  notes?: string;
  totalPrice: number;
  // Delivery information
  deliveryMethod?: DeliveryMethod;
  deliveryAddress?: IDeliveryAddress;
  contactPhone?: string;
  // Payment information
  paymentStatus?: PaymentStatus;
  paymentReference?: string;
  paymentMethod?: PaymentMethod;
  paidAt?: Date;
  paymentAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReview extends Document {
  _id: Types.ObjectId;
  bookingId?: Types.ObjectId;
  orderId?: Types.ObjectId;
  customerId: Types.ObjectId;
  providerId: Types.ObjectId;
  rating: number;
  comment?: string;
  photos: string[];
  response?: string; // Provider's response to the review
  createdAt: Date;
  updatedAt: Date;
}

export interface IFavorite extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  providerId: Types.ObjectId;
  createdAt: Date;
}

export interface IMessage extends Document {
  _id: Types.ObjectId;
  roomId: string;
  senderId: Types.ObjectId;
  receiverId: Types.ObjectId;
  content: string;
  read: boolean;
  createdAt: Date;
}

export type NotificationType = 'booking' | 'order' | 'message' | 'review' | 'reminder';

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

export interface ITimeSlot {
  time: string;
  available: boolean;
}

export interface IAvailability extends Document {
  _id: Types.ObjectId;
  providerId: Types.ObjectId;
  date: Date;
  slots: ITimeSlot[];
  createdAt: Date;
}
