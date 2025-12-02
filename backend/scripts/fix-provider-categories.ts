import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function fixCategories() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('✅ Connected to MongoDB\n');

    const providersCollection = mongoose.connection.collection('serviceproviders');
    const categoriesCollection = mongoose.connection.collection('categories');

    // Get all categories
    const categories = await categoriesCollection.find().toArray();
    console.log(`Found ${categories.length} categories\n`);

    // Create a map of category names to IDs
    const categoryMap = new Map();
    categories.forEach((cat: any) => {
      categoryMap.set(cat.name.toLowerCase(), cat._id);
      categoryMap.set(cat.slug, cat._id);
    });

    // Get all providers
    const providers = await providersCollection.find().toArray();
    console.log(`Found ${providers.length} providers\n`);

    // Mapping based on provider seeding script patterns (updated with actual provider names)
    const providerToCategoryMapping: Record<string, string> = {
      // Restaurants
      'Mama Cass Restaurant': 'restaurants',
      'Tasty Bites Cafe': 'bakery-cafe',
      'The Grill House': 'restaurants',
      'Oriental Express': 'restaurants',

      // Fashion/Boutique
      'Fashion Hub Boutique': 'boutique',
      'Style Street': 'boutique',
      'Chic & Elegant': 'boutique',

      // Laundry
      'Quick Wash Laundry': 'laundry',
      'Premium Clean Laundry': 'laundry',

      // Barbershop
      'FadeCut Barbershop': 'barber',
      'Master Cuts': 'barber',
      'Sharp Blades Barber': 'barber',

      // Beauty/Spa
      'Glamour Beauty Spa': 'beauty-spa',
      'Nail Art Studio': 'beauty-spa',
      'Serenity Wellness Spa': 'massage-wellness',

      // Home Cleaning
      'SparkleClean Services': 'home-cleaning',
      'Fresh Home Cleaners': 'home-cleaning',

      // Handyman/Repairs
      'HandyMan Pro': 'repairs',
      'FixIt Services': 'repairs',

      // Auto/Mechanic
      'Mobile Mechanic Pro': 'auto-repair-mechanics',
      'QuickFix Auto Services': 'auto-repair-mechanics',

      // Others
      'unic styles': 'hair-salon',
    };

    let updated = 0;
    let skipped = 0;

    for (const provider of providers as any[]) {
      const categorySlug = providerToCategoryMapping[provider.businessName];

      if (!categorySlug) {
        console.log(`⚠️  No mapping for: ${provider.businessName}`);
        skipped++;
        continue;
      }

      const newCategoryId = categoryMap.get(categorySlug);

      if (!newCategoryId) {
        console.log(`❌ Category not found for slug: ${categorySlug}`);
        skipped++;
        continue;
      }

      // Update the provider
      await providersCollection.updateOne(
        { _id: provider._id },
        { $set: { category: newCategoryId } }
      );

      console.log(`✅ Updated ${provider.businessName} -> ${categorySlug}`);
      updated++;
    }

    console.log(`\n📊 Summary:`);
    console.log(`  - Updated: ${updated}`);
    console.log(`  - Skipped: ${skipped}`);
    console.log(`  - Total: ${providers.length}`);

    await mongoose.disconnect();
    console.log('\n✨ Done!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixCategories();
