# Marketplace Backend API

Next.js 15 backend with tRPC, MongoDB, and TypeScript for the Local Service Marketplace App.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

Required variables:
- `MONGODB_URI` - MongoDB connection string (Atlas or local)
- `NEXTAUTH_SECRET` - Secret for NextAuth (min 32 characters)
- `JWT_SECRET` - Secret for JWT tokens (min 32 characters)

### 3. Seed Database
```bash
npm run seed
```

### 4. Run Development Server
```bash
npm run dev
```

Server will start on **http://localhost:3001**

## 📁 Project Structure

```
/backend
├── app/
│   ├── api/trpc/[trpc]/   # tRPC API endpoint
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth/              # Authentication utilities
│   │   ├── jwt.ts
│   │   └── password.ts
│   ├── db/
│   │   ├── mongoose.ts    # MongoDB connection
│   │   └── models/        # Mongoose models
│   │       ├── User.ts
│   │       ├── ServiceProvider.ts
│   │       ├── Booking.ts
│   │       ├── Review.ts
│   │       ├── Message.ts
│   │       ├── Category.ts
│   │       ├── Notification.ts
│   │       └── Availability.ts
│   └── trpc/
│       ├── context.ts     # tRPC context (auth, DB)
│       ├── trpc.ts        # tRPC init & procedures
│       ├── router.ts      # Main router
│       └── routers/       # Feature routers
│           ├── auth.ts
│           ├── provider.ts
│           ├── booking.ts
│           ├── review.ts
│           ├── message.ts
│           └── category.ts
├── types/
│   └── index.ts           # TypeScript interfaces
├── scripts/
│   └── seed.ts            # Database seeding
└── package.json
```

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **API**: tRPC v11 (type-safe APIs)
- **Database**: MongoDB with Mongoose
- **Auth**: JWT tokens + bcrypt
- **Validation**: Zod
- **Language**: TypeScript

## 📡 API Routers

### Auth Router (`auth`)
- `signup` - Register new user
- `login` - Authenticate user
- `me` - Get current user
- `updateProfile` - Update user profile
- `updateInterests` - Set user interests
- `registerPushToken` - Register push notification token

### Category Router (`category`)
- `getAll` - Get all service categories

### Provider Router (`provider`)
- `create` - Create provider profile
- `update` - Update provider profile
- `getNearby` - Get providers near location (geospatial query)
- `getById` - Get provider details
- `search` - Full-text search providers
- `getMyProfile` - Get own provider profile
- `getStats` - Get provider analytics

### Booking Router (`booking`)
- `create` - Create new booking
- `updateStatus` - Accept/decline/complete booking
- `cancel` - Cancel booking
- `getMyBookings` - Get customer bookings
- `getProviderBookings` - Get provider bookings
- `getById` - Get booking details

### Review Router (`review`)
- `create` - Submit review
- `getByProvider` - Get provider reviews
- `getStats` - Get rating statistics

### Message Router (`message`)
- `send` - Send message
- `getByRoom` - Get conversation messages
- `getConversations` - Get all conversations
- `getUnreadCount` - Get unread message count

## 🗄 Database Collections

### users
User accounts (customers & providers)

### service_providers
Business profiles with geospatial location (2dsphere index)

### categories
Service categories (seeded)

### bookings
Booking requests and appointments

### reviews
Customer reviews and ratings

### messages
Real-time chat messages

### notifications
Push notifications log

### availability
Provider time slot availability

## 🔐 Authentication

JWT-based authentication:
1. Client signs up/logs in → receives JWT token
2. Token included in `Authorization: Bearer <token>` header
3. Protected procedures verify token in tRPC context

### Procedure Types
- `publicProcedure` - No auth required
- `protectedProcedure` - Requires authentication
- `customerProcedure` - Requires customer role
- `providerProcedure` - Requires provider role

## 🌍 Geospatial Queries

MongoDB's 2dsphere index enables location-based search:

```typescript
// Find providers within 5km radius
provider.getNearby({
  latitude: 6.5244,
  longitude: 3.3792,
  radius: 5000, // meters
  category: "barber-id"
})
```

Coordinates stored as GeoJSON:
```json
{
  "type": "Point",
  "coordinates": [longitude, latitude]
}
```

## 🧪 Testing the API

### Using tRPC Client (Frontend)
```typescript
const providers = await trpc.provider.getNearby.query({
  latitude: 6.5244,
  longitude: 3.3792,
  radius: 5000
});
```

### Using HTTP (Testing)
```bash
curl http://localhost:3001/api/trpc/category.getAll
```

## 📦 Available Scripts

- `npm run dev` - Start development server (port 3001)
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run seed` - Seed database with categories
- `npm run lint` - Run ESLint

## 🔧 Environment Setup

### Local MongoDB
```bash
MONGODB_URI=mongodb://localhost:27017/marketplace-db
```

### MongoDB Atlas (Free Tier)
1. Create cluster at https://cloud.mongodb.com
2. Get connection string
3. Add to `.env.local`:
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/marketplace-db
```

## 🚢 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy automatically

### Other Platforms
- Railway
- Render
- DigitalOcean App Platform

All support Next.js out of the box.

## 📊 Database Indexes

Critical indexes for performance:
- `service_providers.location` - 2dsphere (geospatial)
- `service_providers.businessName, description` - text search
- `bookings.customerId, status`
- `bookings.providerId, status`
- `messages.roomId, createdAt`
- `reviews.providerId, createdAt`

## 🔒 Security

- Passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens expire after 30 days
- Protected routes require valid token
- Role-based access control (customer/provider)
- Input validation with Zod schemas

## 🐛 Troubleshooting

**MongoDB connection failed:**
- Check `MONGODB_URI` in `.env.local`
- Ensure IP is whitelisted in MongoDB Atlas
- Verify network connectivity

**tRPC errors:**
- Check authorization header format
- Verify token is valid
- Ensure user role matches procedure requirements

**Port already in use:**
```bash
# Change port in package.json
"dev": "next dev -p 3002"
```

## 📝 License

ISC
