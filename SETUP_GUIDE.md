# 🏪 Local Service Marketplace App - Setup Guide

Complete guide to get your marketplace app running locally and deployed.

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running Both Services](#running-both-services)
6. [Database Setup](#database-setup)
7. [Testing](#testing)
8. [Deployment](#deployment)

---

## 🎯 Project Overview

This is a full-stack local service marketplace application built with:

**Backend:**
- Next.js 15 with App Router
- tRPC for type-safe APIs
- MongoDB with Mongoose
- JWT authentication
- Geospatial queries for location-based search

**Frontend:**
- React Native with Expo
- Expo Router for navigation
- TypeScript
- Zustand for state management
- React Query for data fetching
- React Native Maps for geolocation

**Architecture:**
```
/marketplace-app
├── /backend      # Next.js API server (Port 3001)
└── /frontend     # React Native mobile app (Expo)
```

---

## ✅ Prerequisites

Before you begin, ensure you have installed:

1. **Node.js** (v18 or higher)
   ```bash
   node --version  # Should be v18+
   ```

2. **npm** or **yarn**
   ```bash
   npm --version
   ```

3. **MongoDB** (choose one):
   - Option A: MongoDB Atlas (Free cloud database) ✅ Recommended
   - Option B: Local MongoDB installation

4. **Expo CLI** (for React Native)
   ```bash
   npm install -g expo-cli
   ```

5. **Mobile Development Setup**:
   - For iOS: Xcode (Mac only)
   - For Android: Android Studio
   - OR use Expo Go app on your phone for testing

---

## 🔧 Backend Setup

### Step 1: Navigate to Backend
```bash
cd marketplace-app/backend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Environment Variables

Create `.env.local` file:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your values:

```env
# MongoDB Atlas (Free Tier)
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/marketplace-db?retryWrites=true&w=majority

# Generate secure secrets (32+ characters)
NEXTAUTH_SECRET=your-super-secret-nextauth-key-min-32-characters
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# URLs
NEXTAUTH_URL=http://localhost:3001
FRONTEND_URL=http://localhost:8081

# Cloudinary (Optional - for image uploads)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**🔐 Generate Secure Secrets:**
```bash
# On Mac/Linux
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Step 4: Set Up MongoDB Atlas (Free)

1. Go to https://cloud.mongodb.com
2. Sign up for free account
3. Create a new cluster (Free M0 tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your actual password
7. Paste into `MONGODB_URI` in `.env.local`

**Important:** Whitelist your IP address in Atlas:
- Network Access → Add IP Address → Allow Access from Anywhere (for development)

### Step 5: Seed Database
```bash
npm run seed
```

You should see:
```
✅ Inserted 15 categories
   🍽️ Restaurants (restaurants)
   ✂️ Barber (barber)
   ...
```

### Step 6: Start Backend Server
```bash
npm run dev
```

Backend will run on **http://localhost:3001**

✅ Test by visiting: http://localhost:3001

---

## 📱 Frontend Setup

### Step 1: Navigate to Frontend
```bash
cd marketplace-app/frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Install Additional Required Packages
```bash
# Core dependencies
npx expo install expo-location expo-notifications expo-image-picker
npx expo install react-native-maps

# State management and API
npm install zustand @tanstack/react-query axios

# tRPC client
npm install @trpc/client @trpc/react-query superjson

# Forms and validation
npm install react-hook-form zod

# UI components
npm install @gorhom/bottom-sheet
npm install react-native-reanimated react-native-gesture-handler

# Socket.io for real-time features
npm install socket.io-client

# Utilities
npm install @react-native-community/netinfo
npm install expo-constants
```

### Step 4: Configure Environment Variables

Create `.env` file in frontend directory:
```bash
EXPO_PUBLIC_API_URL=http://localhost:3001/api/trpc
EXPO_PUBLIC_WS_URL=http://localhost:3001
```

**For testing on physical device:**
Find your computer's local IP:
```bash
# Mac/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

Update `.env`:
```bash
EXPO_PUBLIC_API_URL=http://192.168.1.xxx:3001/api/trpc
EXPO_PUBLIC_WS_URL=http://192.168.1.xxx:3001
```

### Step 5: Start Expo Development Server
```bash
npx expo start
```

You'll see a QR code and options:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR with Expo Go app on your phone

---

## 🚀 Running Both Services

### Terminal 1 - Backend
```bash
cd marketplace-app/backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd marketplace-app/frontend
npx expo start
```

### Testing the Connection

1. Open the app in Expo Go or simulator
2. Try signing up with test account:
   - Email: test@example.com
   - Password: test123
   - Name: Test User
   - Role: Customer

3. If successful, you'll see the home screen!

---

## 🗄 Database Setup

### MongoDB Atlas (Recommended for MVP)

**Why Atlas?**
- ✅ Free tier: 512MB storage
- ✅ Handles 20K users easily
- ✅ Automatic backups
- ✅ Built-in monitoring
- ✅ No server management

**Setup Steps:**
1. Create account at https://cloud.mongodb.com
2. Create free M0 cluster (select closest region)
3. Create database user (username/password)
4. Whitelist IP address
5. Get connection string
6. Update `.env.local` in backend

### Local MongoDB (Alternative)

**Install:**
```bash
# Mac (with Homebrew)
brew tap mongodb/brew
brew install mongodb-community

# Start service
brew services start mongodb-community

# Use in backend .env.local
MONGODB_URI=mongodb://localhost:27017/marketplace-db
```

---

## 🧪 Testing

### Test Backend API

**Option 1: Using curl**
```bash
# Test health endpoint
curl http://localhost:3001

# Test categories
curl http://localhost:3001/api/trpc/category.getAll
```

**Option 2: Using tRPC client (from frontend)**
```typescript
const categories = await trpc.category.getAll.query();
console.log(categories);
```

### Test Frontend

1. **Signup Flow:**
   - Open app
   - Select "Customer" role
   - Fill signup form
   - Verify JWT token stored

2. **Location Permissions:**
   - Allow location access
   - Verify current location detected

3. **Browse Providers:**
   - Should see empty state (no providers yet)
   - Search should work

---

## 🚢 Deployment

### Backend Deployment (Vercel - Free)

1. **Push to GitHub:**
   ```bash
   cd marketplace-app/backend
   git init
   git add .
   git commit -m "Initial backend"
   git push origin main
   ```

2. **Deploy to Vercel:**
   - Go to https://vercel.com
   - Import GitHub repository
   - Select `/backend` folder
   - Add environment variables:
     - `MONGODB_URI`
     - `NEXTAUTH_SECRET`
     - `JWT_SECRET`
     - `NEXTAUTH_URL` (will be your Vercel URL)
     - `FRONTEND_URL` (your Expo app URL)
   - Deploy!

3. **Update Frontend `.env`:**
   ```bash
   EXPO_PUBLIC_API_URL=https://your-backend.vercel.app/api/trpc
   ```

### Frontend Deployment (EAS)

1. **Install EAS CLI:**
   ```bash
   npm install -g eas-cli
   ```

2. **Configure EAS:**
   ```bash
   cd marketplace-app/frontend
   eas login
   eas build:configure
   ```

3. **Build for iOS/Android:**
   ```bash
   # iOS
   eas build --platform ios

   # Android
   eas build --platform android

   # Both
   eas build --platform all
   ```

4. **Submit to App Stores:**
   ```bash
   eas submit --platform ios
   eas submit --platform android
   ```

---

## 🎯 Next Steps (Phase 2)

After getting the app running, implement:

1. **Authentication UI** (Week 3-4)
   - Login/Signup screens
   - Onboarding flow
   - Role selection

2. **Provider Features** (Week 5-7)
   - Create provider profile
   - Upload photos (Cloudinary)
   - Set services & pricing
   - Opening hours

3. **Discovery Features** (Week 8-10)
   - Map view with markers
   - List view with cards
   - Search and filters
   - Provider detail page

4. **Booking System** (Week 11-13)
   - Calendar picker
   - Time slot selection
   - Booking requests
   - Accept/decline flow

5. **Real-time Chat** (Week 14-15)
   - Socket.io integration
   - Message list
   - Chat room
   - Unread badges

6. **Reviews** (Week 16)
   - Star rating
   - Text reviews
   - Photo uploads
   - Rating calculations

---

## 🐛 Common Issues

### Issue: MongoDB Connection Failed
**Solution:**
- Check `MONGODB_URI` is correct
- Verify IP is whitelisted in Atlas
- Ensure database user has correct permissions

### Issue: Expo Not Connecting to Backend
**Solution:**
- Use your computer's local IP, not `localhost`
- Ensure both backend and frontend are running
- Check firewall isn't blocking port 3001

### Issue: "Cannot find module" errors
**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: tRPC type errors
**Solution:**
- Ensure both frontend and backend use same tRPC version
- Run `npm install` in both directories
- Restart TypeScript server in VS Code

---

## 📚 Resources

- [Next.js Docs](https://nextjs.org/docs)
- [tRPC Docs](https://trpc.io)
- [Expo Docs](https://docs.expo.dev)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)

---

## 🤝 Support

Having issues? Check:
1. This setup guide
2. Backend README.md
3. Console logs for errors
4. MongoDB Atlas connection status

---

**🎉 You're all set! Start building your marketplace app!**
