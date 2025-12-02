import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function createIndexes() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('✅ MongoDB connected successfully');

    const db = mongoose.connection.db!;
    const collection = db.collection('serviceproviders');

    console.log('\n📊 Creating geospatial index...');

    // Check if index already exists
    const existingIndexes = await collection.indexes();
    const has2dsphere = existingIndexes.some(idx =>
      idx.key && idx.key.location === '2dsphere'
    );

    if (has2dsphere) {
      console.log('ℹ️  2dsphere index already exists on location field');
    } else {
      // Create 2dsphere index for location field
      await collection.createIndex({ location: '2dsphere' });
      console.log('✅ Created 2dsphere index on location field');
    }

    // List all indexes
    console.log('\n📋 Current indexes on serviceproviders collection:');
    const indexes = await collection.indexes();
    indexes.forEach((idx, i) => {
      console.log(`  ${i + 1}. ${idx.name}:`, JSON.stringify(idx.key));
    });

    // Test the index with a sample query using find() instead of countDocuments()
    console.log('\n🧪 Testing geospatial query...');
    const testQuery = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [7.0498, 4.8156], // Port Harcourt coordinates [lng, lat]
          },
          $maxDistance: 10000, // 10km
        },
      },
    };

    const testResults = await collection.find(testQuery).limit(1).toArray();
    console.log(`  ✅ Geospatial query working! Found ${testResults.length > 0 ? 'providers' : 'no providers'} (test limited to 1)`);

    console.log('\n✨ Index creation completed successfully!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    process.exit(1);
  }
}

createIndexes();
