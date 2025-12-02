import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ServiceProvider from '../lib/db/models/ServiceProvider';
import Category from '../lib/db/models/Category'; // Import Category model so it's registered

dotenv.config({ path: '.env.local' });

async function debugCategory() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('✅ Connected to MongoDB\n');

    // Ensure Category model is registered
    console.log('Category model registered:', !!Category);

    // Fetch one provider with populated category
    const provider = await ServiceProvider.findOne({ isActive: true })
      .populate('category', 'name icon slug')
      .limit(1);

    if (!provider) {
      console.log('❌ No provider found');
      await mongoose.disconnect();
      return;
    }

    console.log('Provider found:', provider.businessName);
    console.log('\nCategory field analysis:');
    console.log('  Type:', typeof provider.category);
    console.log('  Value:', provider.category);
    console.log('  Is string:', typeof provider.category === 'string');
    console.log('  Is null:', provider.category === null);
    console.log('  Is undefined:', provider.category === undefined);

    if (provider.category && typeof provider.category === 'object') {
      const cat = provider.category as any;
      console.log('\nCategory object details:');
      console.log('  _id:', cat._id);
      console.log('  id:', cat.id);
      console.log('  name:', cat.name);
      console.log('  icon:', cat.icon);
      console.log('  Keys:', Object.keys(cat));
      console.log('  _id toString:', cat._id?.toString());
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

debugCategory();
