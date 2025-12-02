import { inferAsyncReturnType } from '@trpc/server';
import { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch';
import { verifyToken, JWTPayload } from '@/lib/auth/jwt';
import connectDB from '@/lib/db/mongoose';

export async function createContext({ req }: FetchCreateContextFnOptions) {
  // Connect to database
  await connectDB();

  // Get token from Authorization header
  const authHeader = req.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;

  let user: JWTPayload | null = null;

  if (token) {
    user = verifyToken(token);
    console.log('=== TRPC CONTEXT ===');
    console.log('Context - decoded user:', user);
    console.log('Context - userId:', user?.userId);
    console.log('Context - role:', user?.role);
  } else {
    console.log('Context - no token found');
  }

  return {
    user,
    req,
  };
}

export type Context = inferAsyncReturnType<typeof createContext>;
