import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import mongoose from 'mongoose';
import { Category } from '../lib/db/models';
import connectDB from '../lib/db/mongoose';

const categories = [
  // Food & Dining
  { name: 'Restaurants', icon: '🍽️', slug: 'restaurants' },
  { name: 'Bakery & Cafe', icon: '🥐', slug: 'bakery-cafe' },
  { name: 'Fast Food', icon: '🍔', slug: 'fast-food' },
  { name: 'Catering', icon: '🍱', slug: 'catering' },
  { name: 'Grocery & Food Delivery', icon: '🛒', slug: 'grocery-food-delivery' },

  // Beauty & Personal Care
  { name: 'Barber', icon: '✂️', slug: 'barber' },
  { name: 'Beauty & Spa', icon: '💅', slug: 'beauty-spa' },
  { name: 'Hair Salon', icon: '💇', slug: 'hair-salon' },
  { name: 'Makeup Artist', icon: '💄', slug: 'makeup-artist' },
  { name: 'Massage & Wellness', icon: '💆', slug: 'massage-wellness' },

  // Fashion & Retail
  { name: 'Boutique', icon: '🛍️', slug: 'boutique' },
  { name: 'Tailor', icon: '🧵', slug: 'tailor' },
  { name: 'Jewelry & Accessories', icon: '💍', slug: 'jewelry-accessories' },
  { name: 'Shoe Repair & Sales', icon: '👞', slug: 'shoe-repair-sales' },

  // Home Services
  { name: 'Laundry', icon: '🧺', slug: 'laundry' },
  { name: 'Home Cleaning', icon: '🏠', slug: 'home-cleaning' },
  { name: 'Plumbing', icon: '🚰', slug: 'plumbing' },
  { name: 'Electrician', icon: '⚡', slug: 'electrician' },
  { name: 'Carpentry & Woodwork', icon: '🪚', slug: 'carpentry-woodwork' },
  { name: 'Painting & Decoration', icon: '🎨', slug: 'painting-decoration' },
  { name: 'Pest Control', icon: '🐛', slug: 'pest-control' },
  { name: 'Gardening & Landscaping', icon: '🌱', slug: 'gardening-landscaping' },
  { name: 'Moving & Storage', icon: '📦', slug: 'moving-storage' },

  // Repairs & Maintenance
  { name: 'Repairs', icon: '🛠️', slug: 'repairs' },
  { name: 'Phone & Computer Repair', icon: '📱', slug: 'phone-computer-repair' },
  { name: 'Appliance Repair', icon: '🔧', slug: 'appliance-repair' },
  { name: 'HVAC Services', icon: '❄️', slug: 'hvac-services' },

  // Automotive
  { name: 'Car Services', icon: '🚘', slug: 'car-services' },
  { name: 'Car Wash & Detailing', icon: '🚿', slug: 'car-wash-detailing' },
  { name: 'Auto Repair & Mechanics', icon: '🔧', slug: 'auto-repair-mechanics' },
  { name: 'Tire Services', icon: '🛞', slug: 'tire-services' },

  // Health & Wellness
  { name: 'Fitness & Gym', icon: '💪', slug: 'fitness-gym' },
  { name: 'Yoga & Pilates', icon: '🧘', slug: 'yoga-pilates' },
  { name: 'Pharmacy & Medical Supplies', icon: '💊', slug: 'pharmacy-medical' },
  { name: 'Physiotherapy', icon: '🩺', slug: 'physiotherapy' },
  { name: 'Dentistry', icon: '🦷', slug: 'dentistry' },

  // Professional Services
  { name: 'Photography', icon: '📸', slug: 'photography' },
  { name: 'Videography', icon: '🎥', slug: 'videography' },
  { name: 'Event Planning', icon: '🎉', slug: 'event-planning' },
  { name: 'Printing & Design', icon: '🖨️', slug: 'printing-design' },
  { name: 'Tutoring & Education', icon: '📚', slug: 'tutoring-education' },
  { name: 'Music Lessons', icon: '🎵', slug: 'music-lessons' },
  { name: 'Legal Services', icon: '⚖️', slug: 'legal-services' },
  { name: 'Accounting & Tax', icon: '💼', slug: 'accounting-tax' },

  // Pet Services
  { name: 'Pet Services', icon: '🐕', slug: 'pet-services' },
  { name: 'Pet Grooming', icon: '🐩', slug: 'pet-grooming' },
  { name: 'Veterinary', icon: '🏥', slug: 'veterinary' },
  { name: 'Pet Training', icon: '🦮', slug: 'pet-training' },

  // Entertainment & Recreation
  { name: 'DJ & Entertainment', icon: '🎧', slug: 'dj-entertainment' },
  { name: 'Art & Craft Classes', icon: '🎨', slug: 'art-craft-classes' },
  { name: 'Dance Classes', icon: '💃', slug: 'dance-classes' },
  { name: 'Sports Coaching', icon: '⚽', slug: 'sports-coaching' },

  // Miscellaneous
  { name: 'Delivery Services', icon: '🚚', slug: 'delivery-services' },
  { name: 'Courier & Logistics', icon: '📮', slug: 'courier-logistics' },
  { name: 'Security Services', icon: '🔒', slug: 'security-services' },
  { name: 'Travel & Tourism', icon: '✈️', slug: 'travel-tourism' },
  { name: 'Real Estate', icon: '🏡', slug: 'real-estate' },
];

async function seed() {
  try {
    await connectDB();
    console.log('📦 Seeding database...');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('🗑️  Cleared existing categories');

    // Insert categories
    const result = await Category.insertMany(categories);
    console.log(`✅ Inserted ${result.length} categories`);

    console.log('\n📋 Categories:');
    result.forEach((cat) => {
      console.log(`   ${cat.icon} ${cat.name} (${cat.slug})`);
    });

    console.log('\n✨ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
