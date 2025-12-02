// User types
export type UserRole = 'customer' | 'provider' | 'dispatch';

// Business types
export type BusinessType = 'shop' | 'service';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  interests?: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Category types
export interface Category {
  id: string;
  name: string;
  icon: string;
  slug: string;
}

// Location types
export interface Location {
  latitude: number;
  longitude: number;
}

// Service types
export type ItemType = 'product' | 'service';

export interface Service {
  id: string;
  name: string;
  price: number;
  duration?: number;
  itemType?: ItemType;
}

export interface ServiceWithProvider {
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

// Opening hours types
export interface OpeningHours {
  open: string;
  close: string;
  closed: boolean;
}

export interface WeeklyHours {
  monday: OpeningHours;
  tuesday: OpeningHours;
  wednesday: OpeningHours;
  thursday: OpeningHours;
  friday: OpeningHours;
  saturday: OpeningHours;
  sunday: OpeningHours;
}

// Provider types
export type ServiceType = 'shop' | 'personal';

export interface Provider {
  id: string;
  businessName: string;
  description: string;
  category: {
    id: string;
    name: string;
    icon: string;
  };
  serviceType: ServiceType;
  primaryBusinessType?: BusinessType;  // New: Primary business focus
  secondaryBusinessType?: BusinessType;  // New: Optional secondary type
  enabledBusinessTypes?: BusinessType[];  // New: Computed from primary + secondary
  latitude: number;
  longitude: number;
  address: string;
  photos: string[];
  rating: number;
  reviewCount: number;
  services: Service[];
  openingHours?: WeeklyHours;
  contactNumber?: string;
  viewCount?: number;
}

// Booking types
export type BookingStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  provider: {
    id: string;
    businessName: string;
    photo?: string;
    address: string;
    contactNumber: string;
  };
  customer?: {
    id: string;
    name: string;
    avatar?: string;
    phone?: string;
  };
  serviceName: string;
  date: Date;
  timeSlot: string;
  status: BookingStatus;
  totalPrice: number;
  declineReason?: string;
  createdAt: Date;
}

// Review types
export interface Review {
  id: string;
  customer: {
    name: string;
    avatar?: string;
  };
  rating: number;
  comment?: string;
  photos: string[];
  createdAt: Date;
}

export interface RatingStats {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

// Message types
export interface Message {
  id: string;
  roomId: string;
  sender: {
    id: string;
    name: string;
    avatar?: string;
  };
  receiver: {
    id: string;
    name: string;
    avatar?: string;
  };
  content: string;
  read: boolean;
  createdAt: Date;
}

export interface Conversation {
  roomId: string;
  otherUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  lastMessage: {
    content: string;
    createdAt: Date;
    isMine: boolean;
  };
  unreadCount: number;
}

// Provider Stats
export interface ProviderStats {
  viewCount: number;
  totalBookings: number;
  completedBookings: number;
  pendingBookings: number;
  rating: number;
  reviewCount: number;
  completionRate: number;
}
