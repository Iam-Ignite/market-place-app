import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function testQuery() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log('✅ Connected to MongoDB\n');

    const collection = mongoose.connection.collection('serviceproviders');

    // Test the exact query that the app is using
    const userLocation = {
      lng: 7.0026468,
      lat: 4.7983026,
    };

    const query = {
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [userLocation.lng, userLocation.lat], // [lng, lat]
          },
          $maxDistance: 10000000, // 10,000 km
        },
      },
    };

    console.log('📍 Testing query for location:', userLocation);
    console.log('📏 Max distance: 10,000 km\n');

    const results = await collection.find(query).limit(5).toArray();
    console.log('✅ Found', results.length, 'providers\n');

    if (results.length > 0) {
      console.log('First 3 providers:');
      results.slice(0, 3).forEach((provider: any, index) => {
        console.log(`  ${index + 1}. ${provider.businessName}`);
        console.log('     Location:', provider.location);
      });
    } else {
      console.log('❌ No providers found with geospatial query!');

      // Check if any providers exist at all
      const total = await collection.countDocuments({ isActive: true });
      console.log('\nTotal active providers in DB:', total);

      // Check one provider's location format
      const sample = await collection.findOne({ isActive: true });
      if (sample) {
        console.log('\nSample provider location format:');
        console.log('  Name:', sample.businessName);
        console.log('  Location:', JSON.stringify(sample.location, null, 2));
        console.log('  Location type:', typeof sample.location);
        console.log('  Has coordinates:', !!sample.location?.coordinates);
        console.log('  Coordinates:', sample.location?.coordinates);
      }

      // Try a simple non-geospatial query
      console.log('\n🧪 Testing simple query without geospatial filter...');
      const simpleResults = await collection.find({ isActive: true }).limit(3).toArray();
      console.log('Found', simpleResults.length, 'providers with simple query');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testQuery();
