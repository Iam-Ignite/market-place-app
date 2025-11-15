# 🏪 Local Service Marketplace App

A full-stack mobile marketplace application connecting customers with local service providers. Built with React Native (Expo), Next.js, tRPC, and MongoDB.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-blue)

## 📱 Features

### For Customers
- ✅ **Authentication** - Secure signup/login with JWT tokens
- ✅ **Onboarding** - Personalized interest selection
- ✅ **Location-based Discovery** - Find services nearby
- 🚧 **Browse Providers** - List and map views
- 🚧 **Search & Filters** - Find exactly what you need
- 🚧 **Booking System** - Request appointments with providers
- 🚧 **Real-time Chat** - Message providers directly
- 🚧 **Reviews & Ratings** - Leave feedback for services

### For Service Providers
- ✅ **Business Profile** - Create and manage your business
- 🚧 **Booking Management** - Accept/decline requests
- 🚧 **Availability Calendar** - Set your schedule
- 🚧 **Analytics Dashboard** - Track views and bookings
- 🚧 **Customer Communication** - Chat with customers

## 🛠 Tech Stack

### Frontend (Mobile App)
- **Framework**: React Native with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **API Client**: tRPC React Query
- **UI**: Custom components + React Native Reanimated
- **Maps**: React Native Maps
- **Forms**: React Hook Form + Zod validation

### Backend (API)
- **Framework**: Next.js 15 (App Router)
- **API**: tRPC v11 (type-safe APIs)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens + bcrypt
- **Real-time**: Socket.io (planned)
- **Geospatial**: MongoDB 2dsphere indexes

### Infrastructure
- **Database**: MongoDB Atlas (Free M0 tier - 512MB)
- **Backend Hosting**: Vercel (Free tier)
- **File Storage**: Cloudinary (Free - 25GB)
- **Push Notifications**: Expo Push Service (Free)

**Total Cost**: $0/month for up to 20K users ✅

## 📁 Project Structure

```
/marketplace-app
├── /backend                  # Next.js API server
│   ├── app/
│   │   └── api/trpc/        # tRPC endpoint
│   ├── lib/
│   │   ├── auth/            # JWT, password hashing
│   │   ├── db/
│   │   │   ├── mongoose.ts  # MongoDB connection
│   │   │   └── models/      # Mongoose models
│   │   └── trpc/
│   │       ├── context.ts   # Auth context
│   │       ├── trpc.ts      # Procedures
│   │       └── routers/     # API routers
│   ├── types/               # TypeScript types
│   ├── scripts/             # Seed scripts
│   ├── .env.local           # Environment variables
│   └── README.md
│
├── /frontend                 # React Native mobile app
│   ├── app/
│   │   ├── (auth)/          # Auth screens ✅
│   │   │   ├── welcome.tsx
│   │   │   ├── role-selection.tsx
│   │   │   ├── login.tsx
│   │   │   ├── signup.tsx
│   │   │   └── onboarding.tsx
│   │   ├── (tabs)/          # Main app screens
│   │   └── _layout.tsx
│   ├── src/
│   │   ├── api/             # tRPC client
│   │   ├── components/
│   │   │   ├── ui/          # Button, Input, etc.
│   │   │   └── features/    # Feature components
│   │   ├── hooks/           # Custom hooks
│   │   ├── store/           # Zustand stores
│   │   ├── types/           # TypeScript types
│   │   └── providers/       # Context providers
│   ├── .env                 # Environment variables
│   └── package.json
│
├── SETUP_GUIDE.md           # Detailed setup instructions
└── README.md                # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- MongoDB Atlas account (free)

### 1. Clone & Install

```bash
# Clone the repository
cd marketplace-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Set Up MongoDB Atlas (Free)

1. Create account at https://cloud.mongodb.com
2. Create a free M0 cluster
3. Create database user
4. Whitelist IP address (0.0.0.0/0 for development)
5. Get connection string

### 3. Configure Backend

```bash
cd backend
cp .env.example .env.local
```

Edit `.env.local`:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/marketplace-db
NEXTAUTH_SECRET=your-secret-min-32-chars
JWT_SECRET=your-jwt-secret-min-32-chars
NEXTAUTH_URL=http://localhost:3001
FRONTEND_URL=http://localhost:8081
```

Generate secrets:
```bash
openssl rand -base64 32
```

### 4. Seed Database

```bash
cd backend
npm run seed
```

### 5. Configure Frontend

```bash
cd frontend
```

Edit `.env`:
```env
EXPO_PUBLIC_API_URL=http://localhost:3001/api/trpc
EXPO_PUBLIC_WS_URL=http://localhost:3001
```

**For physical device testing**, use your computer's IP:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.xxx:3001/api/trpc
```

### 6. Run Both Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server starts on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npx expo start
# Scan QR code with Expo Go app
# Or press 'i' for iOS simulator, 'a' for Android emulator
```

### 7. Test the App

1. Open app in Expo Go or simulator
2. Complete welcome slides
3. Select "Customer" role
4. Sign up with your email
5. Select interests
6. Allow location permission
7. You're in! 🎉

## ✅ What's Been Built (Phase 1)

### Backend API ✅
- [x] MongoDB connection with Mongoose
- [x] 8 database models (User, Provider, Booking, etc.)
- [x] JWT authentication system
- [x] 6 tRPC routers:
  - Auth (signup, login, profile)
  - Category (get all categories)
  - Provider (CRUD, geospatial search)
  - Booking (create, manage, status updates)
  - Review (create, get stats)
  - Message (send, conversations)
- [x] Geospatial queries with 2dsphere index
- [x] Full-text search
- [x] Seed script (15 categories)

### Frontend App ✅
- [x] Expo + React Native setup
- [x] tRPC client configuration
- [x] Zustand state management (auth, location)
- [x] Authentication screens:
  - Welcome/intro slides
  - Role selection (customer/provider)
  - Login
  - Signup
  - Onboarding (interests + location)
- [x] Reusable UI components (Button, Input)
- [x] Protected routes with auth guard
- [x] Type-safe API calls

## 🚧 What's Next (Phase 2-8)

### Phase 2: Discovery Features (Week 5-7)
- [ ] Provider list view with cards
- [ ] Map view with markers & clustering
- [ ] Provider detail page
- [ ] Search & filters
- [ ] Category filtering

### Phase 3: Booking System (Week 8-10)
- [ ] Calendar date picker
- [ ] Time slot selection
- [ ] Booking creation flow
- [ ] Provider booking dashboard
- [ ] Accept/decline bookings

### Phase 4: Real-time Features (Week 11-12)
- [ ] Socket.io integration
- [ ] Chat interface
- [ ] Push notifications
- [ ] Typing indicators
- [ ] Unread badges

### Phase 5: Reviews & Ratings (Week 13)
- [ ] Rating submission
- [ ] Review list
- [ ] Rating statistics
- [ ] Provider reputation system

### Phase 6: Polish & Testing (Week 14-16)
- [ ] Loading states & skeletons
- [ ] Error boundaries
- [ ] Empty states
- [ ] Dark mode
- [ ] Performance optimization
- [ ] End-to-end testing

## 📚 API Documentation

### Authentication Endpoints

```typescript
// Signup
const { token, user } = await trpc.auth.signup.mutate({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe',
  role: 'customer' | 'provider',
});

// Login
const { token, user } = await trpc.auth.login.mutate({
  email: 'user@example.com',
  password: 'password123',
});

// Get current user
const user = await trpc.auth.me.query();
```

### Provider Search

```typescript
// Find providers near location
const providers = await trpc.provider.getNearby.query({
  latitude: 6.5244,
  longitude: 3.3792,
  radius: 5000, // meters
  category: 'category-id', // optional
  limit: 50,
});

// Search providers
const results = await trpc.provider.search.query({
  query: 'haircut',
  latitude: 6.5244,
  longitude: 3.3792,
  radius: 5000,
});
```

### Booking Management

```typescript
// Create booking (customer)
const booking = await trpc.booking.create.mutate({
  providerId: 'provider-id',
  serviceId: 'service-id',
  serviceName: 'Haircut',
  date: new Date(),
  timeSlot: '10:00 AM',
  totalPrice: 3000,
});

// Update booking status (provider)
await trpc.booking.updateStatus.mutate({
  bookingId: 'booking-id',
  status: 'accepted' | 'declined' | 'completed',
  declineReason: 'optional reason',
});
```

## 🗄 Database Schema

### Collections
- **users** - User accounts (customer & provider)
- **service_providers** - Business profiles with geolocation
- **categories** - Service categories (seeded)
- **bookings** - Booking requests
- **reviews** - Customer reviews
- **messages** - Chat messages
- **notifications** - Push notification log
- **availability** - Provider time slots

### Key Indexes
- `service_providers.location` (2dsphere) - Geospatial queries
- `service_providers.businessName, description` (text) - Full-text search
- `bookings.customerId, status` - Fast booking queries
- `messages.roomId, createdAt` - Chat history

## 🔐 Security

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens (30-day expiration)
- Protected API routes
- Role-based access control
- Input validation with Zod schemas
- XSS protection
- CORS configured

## 🧪 Testing

```bash
# Backend
cd backend
npm run dev
# Visit http://localhost:3001

# Test API
curl http://localhost:3001/api/trpc/category.getAll

# Frontend
cd frontend
npx expo start
# Test on device or simulator
```

## 🚢 Deployment

### Backend (Vercel)
```bash
cd backend
vercel
# Add environment variables in Vercel dashboard
```

### Frontend (EAS)
```bash
cd frontend
eas login
eas build:configure
eas build --platform all
eas submit --platform all
```

## 📊 Current Progress

**Overall**: ~30% complete

- ✅ Backend Foundation: 100%
- ✅ Authentication: 100%
- 🚧 Discovery Features: 0%
- 🚧 Booking System: 0%
- 🚧 Real-time Chat: 0%
- 🚧 Reviews: 0%
- 🚧 Polish: 0%

**Timeline**: 14-16 weeks to full MVP

## 🤝 Contributing

This is a personal/commercial project. Contributions guidelines TBD.

## 📄 License

Proprietary - All rights reserved

## 🐛 Known Issues

- [ ] Geospatial queries need MongoDB Atlas (not local MongoDB)
- [ ] Location permission must be granted for full experience
- [ ] Socket.io not yet implemented
- [ ] No payment integration (future phase)

## 📞 Support

For setup issues, see `SETUP_GUIDE.md`

## 🎯 Goals

1. **Launch MVP**: 16 weeks
2. **100 Users**: Month 1
3. **1000 Users**: Month 3
4. **10K Users**: Month 6
5. **Break even**: Month 9

---

**Built with ❤️ using modern web technologies**

Last updated: Nov 2024
# market-place-app
