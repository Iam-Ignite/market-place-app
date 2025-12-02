import React, { useState, useEffect, useMemo } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc, createTRPCClient } from '../api/trpc';
import { useAuthStore } from '../store/authStore';

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 1,
          },
        },
      })
  );

  // Recreate tRPC client when token changes
  const trpcClient = useMemo(() => {
    console.log('Creating new tRPC client with token:', token ? 'present' : 'missing');
    return createTRPCClient();
  }, [token]);

  // Clear query cache when token changes
  useEffect(() => {
    queryClient.clear();
  }, [token, queryClient]);

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}
