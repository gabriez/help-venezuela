import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

const queryClient = postgres(process.env.SUPABASE_URL!);

export const db = drizzle(queryClient, { schema });
