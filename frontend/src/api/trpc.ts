import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import superjson from 'superjson';
import type { AppRouter } from '../../../backend/lib/trpc/router';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create tRPC React hooks
export const trpc = createTRPCReact<AppRouter>();

// Get API URL from environment
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api/trpc';

console.log('API_URL:', API_URL);

// Create tRPC client
export const createTRPCClient = () => {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: API_URL,
        maxURLLength: 2083,
        transformer: superjson,
        async headers() {
          // Get auth token from AsyncStorage
          const token = await AsyncStorage.getItem('@auth_token');
          console.log('tRPC headers - token:', token ? 'present' : 'missing');
          return {
            authorization: token ? `Bearer ${token}` : '',
          };
        },
      }),
    ],
  });
};
