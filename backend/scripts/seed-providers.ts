import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env.local file
config({ path: resolve(__dirname, '../.env.local') });

import mongoose from 'mongoose';
import { ServiceProvider, Category, User } from '../lib/db/models';
import connectDB from '../lib/db/mongoose';
import { hashPassword } from '../lib/auth/password';

// Sample coordinates around Port Harcourt, Nigeria area
const PORT_HARCOURT_CENTER = { lat: 4.8156, lng: 7.0498 };

// Generate random coordinates within ~10km of center
function getRandomLocation() {
  const radiusInDegrees = 0.1; // ~10km
  const u = Math.random();
  const v = Math.random();
  const w = radiusInDegrees * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);

  return {
    lat: PORT_HARCOURT_CENTER.lat + y,
    lng: PORT_HARCOURT_CENTER.lng + x,
  };
}

const DUMMY_PROVIDERS = [
  // SHOPS - RESTAURANTS
  {
    businessName: 'Mama Cass Restaurant',
    description: 'Authentic Nigerian cuisine with a modern twist. Fresh ingredients, great atmosphere.',
    serviceType: 'shop' as const,
    categorySlug: 'restaurants',
    photos: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800'],
    contactNumber: '+234 801 234 5001',
    services: [
      { name: 'Jollof Rice', price: 2500, duration: 30 },
      { name: 'Fried Rice', price: 2000, duration: 25 },
      { name: 'Pepper Soup', price: 1500, duration: 20 },
      { name: 'Egusi Soup with Pounded Yam', price: 3000, duration: 35 },
      { name: 'Suya Platter', price: 2800, duration: 20 },
    ],
    rating: 4.5,
    reviewCount: 156,
  },
  {
    businessName: 'Tasty Bites Cafe',
    description: 'Cozy cafe serving breakfast, lunch and specialty coffee.',
    serviceType: 'shop' as const,
    categorySlug: 'restaurants',
    photos: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800'],
    contactNumber: '+234 801 234 5002',
    services: [
      { name: 'Breakfast Combo', price: 3000, duration: 15 },
      { name: 'Cappuccino', price: 800, duration: 5 },
      { name: 'Sandwich', price: 1500, duration: 10 },
      { name: 'Smoothie Bowl', price: 2200, duration: 10 },
      { name: 'Pastries', price: 1200, duration: 5 },
    ],
    rating: 4.7,
    reviewCount: 89,
  },
  {
    businessName: 'The Grill House',
    description: 'Premium grilled dishes and continental cuisine.',
    serviceType: 'shop' as const,
    categorySlug: 'restaurants',
    photos: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'],
    contactNumber: '+234 801 234 5016',
    services: [
      { name: 'Grilled Chicken', price: 3500, duration: 40 },
      { name: 'BBQ Ribs', price: 4500, duration: 45 },
      { name: 'Steak & Chips', price: 5000, duration: 40 },
      { name: 'Fish & Chips', price: 3800, duration: 35 },
    ],
    rating: 4.8,
    reviewCount: 203,
  },
  {
    businessName: 'Oriental Express',
    description: 'Authentic Asian cuisine - Chinese, Thai, and Japanese dishes.',
    serviceType: 'shop' as const,
    categorySlug: 'restaurants',
    photos: ['https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800'],
    contactNumber: '+234 801 234 5017',
    services: [
      { name: 'Chicken Fried Rice', price: 2800, duration: 25 },
      { name: 'Spring Rolls', price: 1500, duration: 15 },
      { name: 'Sweet & Sour Chicken', price: 3200, duration: 30 },
      { name: 'Pad Thai', price: 3500, duration: 30 },
      { name: 'Sushi Platter', price: 5500, duration: 20 },
    ],
    rating: 4.6,
    reviewCount: 127,
  },
  // SHOPS - BOUTIQUE
  {
    businessName: 'Fashion Hub Boutique',
    description: 'Trendy clothing and accessories for men and women.',
    serviceType: 'shop' as const,
    categorySlug: 'boutique',
    photos: ['https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800'],
    contactNumber: '+234 801 234 5003',
    services: [
      { name: 'Personal Styling', price: 5000, duration: 60 },
      { name: 'Wardrobe Consultation', price: 10000, duration: 120 },
      { name: 'Shopping Assistant', price: 8000, duration: 90 },
    ],
    rating: 4.3,
    reviewCount: 67,
  },
  {
    businessName: 'Style Street',
    description: 'Latest fashion trends and custom tailoring services.',
    serviceType: 'shop' as const,
    categorySlug: 'boutique',
    photos: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800'],
    contactNumber: '+234 801 234 5004',
    services: [
      { name: 'Custom Suit', price: 35000, duration: 180 },
      { name: 'Custom Dress', price: 25000, duration: 150 },
      { name: 'Alterations', price: 5000, duration: 60 },
      { name: 'Shirt Tailoring', price: 8000, duration: 90 },
    ],
    rating: 4.6,
    reviewCount: 93,
  },
  {
    businessName: 'Chic & Elegant',
    description: 'High-end fashion boutique with designer collections.',
    serviceType: 'shop' as const,
    categorySlug: 'boutique',
    photos: ['https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800'],
    contactNumber: '+234 801 234 5018',
    services: [
      { name: 'VIP Styling Session', price: 15000, duration: 120 },
      { name: 'Evening Gown Fitting', price: 40000, duration: 180 },
      { name: 'Accessory Selection', price: 3000, duration: 30 },
    ],
    rating: 4.9,
    reviewCount: 78,
  },
  // SHOPS - LAUNDRY
  {
    businessName: 'Quick Wash Laundry',
    description: 'Fast and reliable laundry and dry cleaning services.',
    serviceType: 'shop' as const,
    categorySlug: 'laundry',
    photos: ['https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=800'],
    contactNumber: '+234 801 234 5005',
    services: [
      { name: 'Wash & Fold', price: 1500, duration: 1440 },
      { name: 'Dry Cleaning', price: 3000, duration: 2880 },
      { name: 'Iron Only', price: 1000, duration: 720 },
      { name: 'Express Service', price: 2500, duration: 480 },
      { name: 'Bedding Cleaning', price: 4000, duration: 1440 },
    ],
    rating: 4.4,
    reviewCount: 142,
  },
  {
    businessName: 'Premium Clean Laundry',
    description: 'Eco-friendly laundry services with pickup and delivery.',
    serviceType: 'shop' as const,
    categorySlug: 'laundry',
    photos: ['https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800'],
    contactNumber: '+234 801 234 5019',
    services: [
      { name: 'Standard Wash', price: 1800, duration: 1440 },
      { name: 'Premium Dry Clean', price: 3500, duration: 2880 },
      { name: 'Suit Care', price: 4500, duration: 2880 },
      { name: 'Stain Removal', price: 2000, duration: 720 },
    ],
    rating: 4.7,
    reviewCount: 98,
  },

  // PERSONAL SERVICES - BARBER
  {
    businessName: 'FadeCut Barbershop',
    description: 'Professional haircuts, shaves and grooming by expert barbers.',
    serviceType: 'personal' as const,
    categorySlug: 'barber',
    photos: ['https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800'],
    contactNumber: '+234 801 234 5006',
    services: [
      { name: 'Haircut', price: 3000, duration: 30 },
      { name: 'Shave', price: 1500, duration: 15 },
      { name: 'Haircut + Shave', price: 4000, duration: 45 },
      { name: 'Hair Dyeing', price: 5000, duration: 60 },
      { name: 'Kids Haircut', price: 2000, duration: 20 },
    ],
    rating: 4.8,
    reviewCount: 234,
  },
  {
    businessName: 'Master Cuts',
    description: 'Modern barbering with traditional techniques.',
    serviceType: 'personal' as const,
    categorySlug: 'barber',
    photos: ['https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800'],
    contactNumber: '+234 801 234 5007',
    services: [
      { name: 'Premium Cut', price: 5000, duration: 45 },
      { name: 'Basic Cut', price: 2500, duration: 25 },
      { name: 'Beard Trim', price: 2000, duration: 20 },
      { name: 'Beard Shaping & Design', price: 3500, duration: 30 },
    ],
    rating: 4.9,
    reviewCount: 187,
  },
  {
    businessName: 'Sharp Blades Barber',
    description: 'Classic and modern cuts with precision and style.',
    serviceType: 'personal' as const,
    categorySlug: 'barber',
    photos: ['https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800'],
    contactNumber: '+234 801 234 5020',
    services: [
      { name: 'Signature Cut', price: 4000, duration: 40 },
      { name: 'Buzz Cut', price: 1500, duration: 15 },
      { name: 'Fade & Design', price: 4500, duration: 50 },
      { name: 'Hot Towel Shave', price: 2500, duration: 25 },
    ],
    rating: 4.7,
    reviewCount: 165,
  },
  // PERSONAL SERVICES - BEAUTY & SPA
  {
    businessName: 'Glamour Beauty Spa',
    description: 'Full service beauty spa offering manicures, pedicures and facials.',
    serviceType: 'personal' as const,
    categorySlug: 'beauty-spa',
    photos: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800'],
    contactNumber: '+234 801 234 5008',
    services: [
      { name: 'Manicure', price: 3500, duration: 45 },
      { name: 'Pedicure', price: 4000, duration: 60 },
      { name: 'Facial Treatment', price: 8000, duration: 90 },
      { name: 'Full Body Massage', price: 12000, duration: 90 },
      { name: 'Waxing', price: 5000, duration: 45 },
    ],
    rating: 4.7,
    reviewCount: 156,
  },
  {
    businessName: 'Nail Art Studio',
    description: 'Creative nail art and professional nail care.',
    serviceType: 'personal' as const,
    categorySlug: 'beauty-spa',
    photos: ['https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800'],
    contactNumber: '+234 801 234 5009',
    services: [
      { name: 'Gel Nails', price: 5000, duration: 60 },
      { name: 'Nail Art', price: 7000, duration: 90 },
      { name: 'Regular Polish', price: 2500, duration: 30 },
      { name: 'Acrylic Nails', price: 8000, duration: 120 },
    ],
    rating: 4.6,
    reviewCount: 98,
  },
  {
    businessName: 'Serenity Wellness Spa',
    description: 'Luxury spa treatments for relaxation and rejuvenation.',
    serviceType: 'personal' as const,
    categorySlug: 'beauty-spa',
    photos: ['https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800'],
    contactNumber: '+234 801 234 5021',
    services: [
      { name: 'Swedish Massage', price: 15000, duration: 60 },
      { name: 'Hot Stone Therapy', price: 18000, duration: 90 },
      { name: 'Aromatherapy', price: 12000, duration: 60 },
      { name: 'Spa Package', price: 35000, duration: 180 },
    ],
    rating: 4.9,
    reviewCount: 211,
  },
  // PERSONAL SERVICES - HOME CLEANING
  {
    businessName: 'SparkleClean Services',
    description: 'Professional home and office cleaning services.',
    serviceType: 'personal' as const,
    categorySlug: 'home-cleaning',
    photos: ['https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800'],
    contactNumber: '+234 801 234 5010',
    services: [
      { name: 'Basic Cleaning', price: 15000, duration: 180 },
      { name: 'Deep Cleaning', price: 25000, duration: 300 },
      { name: 'Office Cleaning', price: 30000, duration: 240 },
      { name: 'Move-in/Move-out Clean', price: 35000, duration: 300 },
    ],
    rating: 4.8,
    reviewCount: 203,
  },
  {
    businessName: 'Fresh Home Cleaners',
    description: 'Eco-friendly cleaning solutions for your home.',
    serviceType: 'personal' as const,
    categorySlug: 'home-cleaning',
    photos: ['https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=800'],
    contactNumber: '+234 801 234 5011',
    services: [
      { name: 'Apartment Cleaning', price: 12000, duration: 120 },
      { name: 'Post-Construction Clean', price: 40000, duration: 360 },
      { name: 'Window Cleaning', price: 8000, duration: 90 },
    ],
    rating: 4.5,
    reviewCount: 134,
  },
  // PERSONAL SERVICES - REPAIRS
  {
    businessName: 'HandyMan Pro',
    description: 'Expert repairs and maintenance for your home.',
    serviceType: 'personal' as const,
    categorySlug: 'repairs',
    photos: ['https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=800'],
    contactNumber: '+234 801 234 5012',
    services: [
      { name: 'Plumbing Repair', price: 10000, duration: 120 },
      { name: 'Electrical Work', price: 15000, duration: 180 },
      { name: 'General Repairs', price: 8000, duration: 90 },
      { name: 'Furniture Assembly', price: 6000, duration: 60 },
    ],
    rating: 4.7,
    reviewCount: 178,
  },
  {
    businessName: 'FixIt Services',
    description: 'Quick and reliable repair services for all your needs.',
    serviceType: 'personal' as const,
    categorySlug: 'repairs',
    photos: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800'],
    contactNumber: '+234 801 234 5013',
    services: [
      { name: 'Appliance Repair', price: 12000, duration: 150 },
      { name: 'Door/Window Repair', price: 8000, duration: 90 },
      { name: 'Painting & Touchup', price: 10000, duration: 180 },
    ],
    rating: 4.6,
    reviewCount: 145,
  },
  // PERSONAL SERVICES - CAR SERVICES
  {
    businessName: 'Mobile Mechanic Pro',
    description: 'Professional car servicing at your location.',
    serviceType: 'personal' as const,
    categorySlug: 'car-services',
    photos: ['https://images.unsplash.com/photo-1632823469883-d244baa54f7a?w=800'],
    contactNumber: '+234 801 234 5014',
    services: [
      { name: 'Oil Change', price: 8000, duration: 45 },
      { name: 'Brake Service', price: 15000, duration: 120 },
      { name: 'General Checkup', price: 5000, duration: 60 },
      { name: 'Battery Replacement', price: 12000, duration: 30 },
      { name: 'Tire Change', price: 6000, duration: 45 },
    ],
    rating: 4.9,
    reviewCount: 267,
  },
  {
    businessName: 'AutoCare On-the-Go',
    description: 'Convenient mobile car care and detailing.',
    serviceType: 'personal' as const,
    categorySlug: 'car-services',
    photos: ['https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800'],
    contactNumber: '+234 801 234 5015',
    services: [
      { name: 'Car Wash', price: 3000, duration: 30 },
      { name: 'Full Detailing', price: 12000, duration: 180 },
      { name: 'Interior Cleaning', price: 6000, duration: 90 },
      { name: 'Engine Wash', price: 5000, duration: 45 },
      { name: 'Polishing & Waxing', price: 8000, duration: 120 },
    ],
    rating: 4.7,
    reviewCount: 192,
  },
  {
    businessName: 'QuickFix Auto Services',
    description: 'Fast and affordable car maintenance and repairs.',
    serviceType: 'personal' as const,
    categorySlug: 'car-services',
    photos: ['https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=800'],
    contactNumber: '+234 801 234 5022',
    services: [
      { name: 'AC Recharge', price: 10000, duration: 60 },
      { name: 'Alignment', price: 7000, duration: 45 },
      { name: 'Diagnostic Test', price: 5000, duration: 30 },
      { name: 'Minor Repairs', price: 8000, duration: 90 },
    ],
    rating: 4.5,
    reviewCount: 143,
  },
];

async function seed() {
  try {
    await connectDB();
    console.log('📦 Seeding service providers...\n');

    // Get all categories
    const categories = await Category.find();
    const categoryMap = new Map(categories.map((cat) => [cat.slug, cat._id.toString()]));

    // Create a dummy user for each provider
    let createdCount = 0;
    let skippedCount = 0;

    for (const providerData of DUMMY_PROVIDERS) {
      // Check if provider already exists
      const existing = await ServiceProvider.findOne({ businessName: providerData.businessName });
      if (existing) {
        console.log(`⏭️  Skipped: ${providerData.businessName} (already exists)`);
        skippedCount++;
        continue;
      }

      const categoryId = categoryMap.get(providerData.categorySlug);
      if (!categoryId) {
        console.log(`⚠️  Skipped: ${providerData.businessName} (category not found)`);
        skippedCount++;
        continue;
      }

      // Create dummy user for this provider
      const userEmail = `${providerData.businessName.toLowerCase().replace(/\s+/g, '')}@test.com`;
      let user = await User.findOne({ email: userEmail });

      if (!user) {
        user = await User.create({
          email: userEmail,
          password: await hashPassword('password123'),
          name: providerData.businessName,
          role: 'provider',
          phone: providerData.contactNumber,
        });
      }

      // Generate random location
      const location = getRandomLocation();

      // Create provider
      await ServiceProvider.create({
        userId: user._id,
        businessName: providerData.businessName,
        description: providerData.description,
        category: categoryId,
        serviceType: providerData.serviceType,
        location: {
          type: 'Point',
          coordinates: [location.lng, location.lat],
        },
        address: `${Math.floor(Math.random() * 500) + 1} ${['Aba Road', 'Port Harcourt-Aba Expressway', 'Trans Amadi', 'GRA Phase 2', 'Old GRA'][Math.floor(Math.random() * 5)]}, Port Harcourt`,
        photos: providerData.photos,
        contactNumber: providerData.contactNumber,
        services: providerData.services,
        openingHours: {
          monday: { open: '09:00', close: '18:00', closed: false },
          tuesday: { open: '09:00', close: '18:00', closed: false },
          wednesday: { open: '09:00', close: '18:00', closed: false },
          thursday: { open: '09:00', close: '18:00', closed: false },
          friday: { open: '09:00', close: '18:00', closed: false },
          saturday: { open: '10:00', close: '16:00', closed: false },
          sunday: { open: '00:00', close: '00:00', closed: true },
        },
        rating: providerData.rating,
        reviewCount: providerData.reviewCount,
        isActive: true,
        viewCount: Math.floor(Math.random() * 500),
      });

      console.log(`✅ Created: ${providerData.businessName} (${providerData.serviceType})`);
      createdCount++;
    }

    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Created: ${createdCount} providers`);
    console.log(`   ⏭️  Skipped: ${skippedCount} providers`);
    console.log('\n✨ Seeding completed successfully!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding providers:', error);
    process.exit(1);
  }
}

seed();
