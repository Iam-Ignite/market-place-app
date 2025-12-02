import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../.env.local') });

import { ServiceProvider, User } from '../lib/db/models';
import connectDB from '../lib/db/mongoose';

async function clearProviders() {
  try {
    await connectDB();
    
    // Delete all providers
    const result = await ServiceProvider.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} providers`);
    
    // Delete all provider users
    const userResult = await User.deleteMany({ role: 'provider' });
    console.log(`🗑️  Deleted ${userResult.deletedCount} provider users`);
    
    console.log('✨ Database cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

clearProviders();
