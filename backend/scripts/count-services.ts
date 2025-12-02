import { config } from 'dotenv';
import { resolve } from 'path';
config({ path: resolve(__dirname, '../.env.local') });

import { ServiceProvider } from '../lib/db/models';
import connectDB from '../lib/db/mongoose';

async function countServices() {
  try {
    await connectDB();
    
    const providers = await ServiceProvider.find({ isActive: true });
    
    let totalServices = 0;
    let shopServices = 0;
    let personalServices = 0;
    
    for (const provider of providers) {
      totalServices += provider.services.length;
      if (provider.serviceType === 'shop') {
        shopServices += provider.services.length;
      } else {
        personalServices += provider.services.length;
      }
    }
    
    console.log('📊 Service Statistics:');
    console.log(`   Total Providers: ${providers.length}`);
    console.log(`   Total Services: ${totalServices}`);
    console.log(`   Shop Services: ${shopServices}`);
    console.log(`   Personal Services: ${personalServices}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

countServices();
